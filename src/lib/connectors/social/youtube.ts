import { AbstractSocialConnector } from './base'
import type { InsightSummary, MetricParams, Platform, PlatformMetric } from '@/lib/types'
import { generateMockInsights } from '@/lib/utils/mock-data'

interface YTConfig {
  apiKey:    string
  channelId: string
}

function getConfig(): YTConfig | null {
  const apiKey    = process.env.YOUTUBE_API_KEY
  const channelId = process.env.YOUTUBE_CHANNEL_ID
  if (!apiKey || !channelId) return null
  return { apiKey, channelId }
}

// YouTube Data API v3 search result item
interface YTSearchItem {
  id:      { videoId: string }
  snippet: { title: string; publishedAt: string }
}

// YouTube Data API v3 video statistics
interface YTVideoStats {
  id:         string
  statistics: {
    viewCount?:    string
    likeCount?:    string
    commentCount?: string
  }
}

// Metrics we can compute from video statistics
const SUPPORTED_METRICS = new Set([
  'impressions', 'reach', 'video_views',
  'likes', 'comments', 'engagements', 'engagement_rate',
])

export class YouTubeConnector extends AbstractSocialConnector {
  platform = 'youtube' as const

  async isAuthenticated(): Promise<boolean> {
    return !!getConfig()
  }

  protected async fetchFromApi(params: MetricParams): Promise<PlatformMetric[]> {
    const config = getConfig()
    if (!config) return []

    // Only request metrics we can actually compute
    const wantedMetrics = params.metrics.filter((m) => SUPPORTED_METRICS.has(m))
    if (wantedMetrics.length === 0) return []

    try {
      // 1 ─ Videos published in the requested date range (up to 50)
      const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search')
      searchUrl.searchParams.set('part',            'snippet')
      searchUrl.searchParams.set('channelId',       config.channelId)
      searchUrl.searchParams.set('type',            'video')
      searchUrl.searchParams.set('order',           'date')
      searchUrl.searchParams.set('publishedAfter',  `${params.startDate}T00:00:00Z`)
      searchUrl.searchParams.set('publishedBefore', `${params.endDate}T23:59:59Z`)
      searchUrl.searchParams.set('maxResults',      '50')
      searchUrl.searchParams.set('key',             config.apiKey)

      const searchRes = await fetch(searchUrl.toString())
      if (!searchRes.ok) {
        const body = await searchRes.text().catch(() => '')
        console.error(`YouTube search error: ${searchRes.status}`, body)
        return []
      }

      const searchData = await searchRes.json()
      const searchItems: YTSearchItem[] = searchData.items ?? []
      if (searchItems.length === 0) return []

      // 2 ─ Fetch statistics for those videos in one batch call
      const videoIds = searchItems.map((i) => i.id.videoId).filter(Boolean)
      const statsUrl = new URL('https://www.googleapis.com/youtube/v3/videos')
      statsUrl.searchParams.set('part', 'statistics')
      statsUrl.searchParams.set('id',   videoIds.join(','))
      statsUrl.searchParams.set('key',  config.apiKey)

      const statsRes = await fetch(statsUrl.toString())
      if (!statsRes.ok) return []

      const statsData = await statsRes.json()
      const statsById = new Map<string, YTVideoStats['statistics']>()
      for (const item of statsData.items ?? []) {
        statsById.set(item.id, item.statistics)
      }

      // 3 ─ Aggregate stats into time buckets (day / week / month)
      type Bucket = { views: number; likes: number; comments: number }
      const buckets = new Map<string, Bucket>()

      for (const item of searchItems) {
        const stats = statsById.get(item.id.videoId)
        if (!stats) continue

        const key    = toBucketKey(item.snippet.publishedAt.slice(0, 10), params.granularity)
        const prev   = buckets.get(key) ?? { views: 0, likes: 0, comments: 0 }
        buckets.set(key, {
          views:    prev.views    + parseInt(stats.viewCount    ?? '0', 10),
          likes:    prev.likes    + parseInt(stats.likeCount    ?? '0', 10),
          comments: prev.comments + parseInt(stats.commentCount ?? '0', 10),
        })
      }

      // 4 ─ Expand buckets → PlatformMetric[]
      const results: PlatformMetric[] = []
      for (const [date, b] of buckets) {
        for (const metric of wantedMetrics) {
          let value: number
          switch (metric) {
            case 'video_views':
            case 'impressions':
            case 'reach':
              value = b.views; break
            case 'likes':
              value = b.likes; break
            case 'comments':
              value = b.comments; break
            case 'engagements':
              value = b.likes + b.comments; break
            case 'engagement_rate':
              value = b.views > 0
                ? parseFloat(((b.likes + b.comments) / b.views * 100).toFixed(2))
                : 0
              break
            default:
              continue
          }
          results.push({ date, platform: this.platform, metric, value })
        }
      }

      return results.sort((a, b) => a.date.localeCompare(b.date))
    } catch (e) {
      console.error('YouTubeConnector.fetchFromApi error:', e)
      return []
    }
  }

  async fetchInsights(): Promise<InsightSummary> {
    const config = getConfig()
    if (!config) return generateMockInsights(this.platform)

    try {
      // 1 ─ Channel-level statistics (subscriber count)
      const channelUrl = new URL('https://www.googleapis.com/youtube/v3/channels')
      channelUrl.searchParams.set('part', 'statistics')
      channelUrl.searchParams.set('id',   config.channelId)
      channelUrl.searchParams.set('key',  config.apiKey)

      const channelRes = await fetch(channelUrl.toString())
      if (!channelRes.ok) {
        const body = await channelRes.text().catch(() => '')
        console.error(`YouTube channels error: ${channelRes.status}`, body)
        return generateMockInsights(this.platform)
      }

      const channelData = await channelRes.json()
      const channel = channelData.items?.[0]
      if (!channel) return generateMockInsights(this.platform)

      const subscribers = parseInt(channel.statistics.subscriberCount ?? '0', 10)

      // 2 ─ Top videos from the last 30 days (sorted by view count)
      const thirtyAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        .toISOString().split('T')[0]

      const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search')
      searchUrl.searchParams.set('part',           'snippet')
      searchUrl.searchParams.set('channelId',      config.channelId)
      searchUrl.searchParams.set('type',           'video')
      searchUrl.searchParams.set('order',          'viewCount')
      searchUrl.searchParams.set('publishedAfter', `${thirtyAgo}T00:00:00Z`)
      searchUrl.searchParams.set('maxResults',     '10')
      searchUrl.searchParams.set('key',            config.apiKey)

      let reach          = 0
      let engagements    = 0
      let topPost: InsightSummary['topPost'] = undefined

      const recentRes = await fetch(searchUrl.toString())
      if (recentRes.ok) {
        const recentData = await recentRes.json()
        const recentItems: YTSearchItem[] = recentData.items ?? []

        if (recentItems.length > 0) {
          const videoIds = recentItems.map((i) => i.id.videoId).filter(Boolean)

          const vstatsUrl = new URL('https://www.googleapis.com/youtube/v3/videos')
          vstatsUrl.searchParams.set('part', 'statistics')
          vstatsUrl.searchParams.set('id',   videoIds.join(','))
          vstatsUrl.searchParams.set('key',  config.apiKey)

          const vstatsRes = await fetch(vstatsUrl.toString())
          if (vstatsRes.ok) {
            const vstatsData = await vstatsRes.json()
            const vstatsById = new Map<string, YTVideoStats['statistics']>()
            for (const item of vstatsData.items ?? []) {
              vstatsById.set(item.id, item.statistics)
            }

            for (const v of vstatsData.items ?? []) {
              reach       += parseInt(v.statistics.viewCount    ?? '0', 10)
              engagements += parseInt(v.statistics.likeCount    ?? '0', 10)
                           + parseInt(v.statistics.commentCount ?? '0', 10)
            }

            // Top video = first result (API returned by viewCount desc)
            const topItem  = recentItems[0]
            const topStats = vstatsById.get(topItem.id.videoId)
            topPost = {
              id:          topItem.id.videoId,
              title:       topItem.snippet.title,
              url:         `https://youtube.com/watch?v=${topItem.id.videoId}`,
              engagements: topStats
                ? parseInt(topStats.likeCount    ?? '0', 10)
                + parseInt(topStats.commentCount ?? '0', 10)
                : 0,
              impressions: topStats
                ? parseInt(topStats.viewCount ?? '0', 10)
                : 0,
            }
          }
        }
      }

      const engagementRate = reach > 0
        ? parseFloat(((engagements / reach) * 100).toFixed(2))
        : 0

      return {
        platform:      this.platform,
        followers:     subscribers,
        followersDelta: 0, // subscriber delta not available via Data API v3
        reach,
        engagements,
        engagementRate,
        impressions: reach, // views as proxy
        topPost,
      }
    } catch (e) {
      console.error('YouTubeConnector.fetchInsights error:', e)
      return generateMockInsights(this.platform)
    }
  }
}

// ─── helpers ─────────────────────────────────────────────────────────────────

function toBucketKey(dateStr: string, granularity: string): string {
  if (granularity === 'month') return `${dateStr.slice(0, 7)}-01`
  if (granularity === 'week')  return getMonday(dateStr)
  return dateStr
}

function getMonday(dateStr: string): string {
  const d   = new Date(dateStr)
  const day = d.getUTCDay() // 0 = Sunday
  d.setUTCDate(d.getUTCDate() + (day === 0 ? -6 : 1 - day))
  return d.toISOString().split('T')[0]
}
