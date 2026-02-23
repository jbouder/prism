import type { InsightSummary, MetricParams, Platform, PlatformMetric } from '@/lib/types'
import { eachDayOfInterval, format, parseISO } from 'date-fns'

const PLATFORM_SEEDS: Record<Platform, number> = {
  facebook: 1.4,
  instagram: 2.1,
  threads: 0.7,
  x: 1.8,
  linkedin: 1.2,
  tiktok: 3.5,
  pinterest: 0.9,
  bluesky: 0.5,
  youtube: 2.8,
}

function seededRandom(seed: number, day: number, metricIndex: number): number {
  const x = Math.sin(seed * 100 + day + metricIndex * 17) * 10000
  return x - Math.floor(x)
}

const METRIC_RANGES: Record<string, [number, number]> = {
  impressions:     [5_000, 80_000],
  reach:           [3_000, 60_000],
  engagements:     [200,   5_000],
  engagement_rate: [1,     8],
  followers:       [100,   2_000],
  clicks:          [150,   4_000],
  shares:          [50,    1_500],
  comments:        [30,    800],
  likes:           [150,   4_500],
  video_views:     [1_000, 50_000],
}

export function generateMockTimeSeries(
  platform: Platform,
  params: MetricParams
): PlatformMetric[] {
  const seed = PLATFORM_SEEDS[platform]
  const days = eachDayOfInterval({
    start: parseISO(params.startDate),
    end:   parseISO(params.endDate),
  })

  const results: PlatformMetric[] = []

  params.metrics.forEach((metric, metricIndex) => {
    const [min, max] = METRIC_RANGES[metric] ?? [100, 1000]
    days.forEach((day, dayIndex) => {
      const rand = seededRandom(seed, dayIndex, metricIndex)
      const trend = 1 + (dayIndex / days.length) * 0.15 // slight upward trend
      const value = Math.round((min + rand * (max - min)) * trend * seed)
      results.push({
        date: format(day, 'yyyy-MM-dd'),
        platform,
        metric,
        value,
      })
    })
  })

  return results
}

export function generateMockInsights(platform: Platform): InsightSummary {
  const seed = PLATFORM_SEEDS[platform]
  const base = (min: number, max: number) =>
    Math.round((min + seededRandom(seed, 7, min) * (max - min)) * seed)

  return {
    platform,
    followers:       base(10_000, 200_000),
    followersDelta:  base(50, 2_000),
    reach:           base(5_000, 80_000),
    engagements:     base(500, 10_000),
    engagementRate:  parseFloat((seededRandom(seed, 3, 2) * 7 + 1).toFixed(2)),
    impressions:     base(8_000, 120_000),
    topPost: {
      id:          `${platform}-post-1`,
      title:       `Top performing post on ${platform}`,
      url:         `https://${platform}.com/post/1`,
      engagements: base(200, 5_000),
      impressions: base(1_000, 20_000),
    },
  }
}
