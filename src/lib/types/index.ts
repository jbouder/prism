export type Platform =
  | 'facebook'
  | 'instagram'
  | 'threads'
  | 'x'
  | 'linkedin'
  | 'tiktok'
  | 'pinterest'
  | 'bluesky'
  | 'youtube'

export type Granularity = 'day' | 'week' | 'month'

export interface MetricParams {
  startDate: string
  endDate: string
  metrics: string[]
  granularity: Granularity
}

export interface PlatformMetric {
  date: string
  platform: Platform
  metric: string
  value: number
}

export interface PostPreview {
  id: string
  title: string
  url: string
  engagements: number
  impressions: number
}

export interface InsightSummary {
  platform: Platform
  followers: number
  followersDelta: number
  reach: number
  engagements: number
  engagementRate: number
  impressions: number
  topPost?: PostPreview
}

export interface AggregatedInsights {
  totalReach: number
  totalEngagements: number
  avgEngagementRate: number
  totalFollowerGrowth: number
  topPlatform: Platform
  byPlatform: Record<Platform, InsightSummary>
}

export interface ReportParams {
  platforms: Platform[]
  startDate: string
  endDate: string
  metrics: string[]
  granularity: Granularity
}

export interface ReportResult {
  id: string
  createdAt: string
  params: ReportParams
  metrics: PlatformMetric[]
  insights: InsightSummary[]
}

export interface DataConnector {
  platform: Platform
  isAuthenticated(): Promise<boolean>
  fetchMetrics(params: MetricParams): Promise<PlatformMetric[]>
  fetchInsights(): Promise<InsightSummary>
  fetchHistorical(params: MetricParams): Promise<PlatformMetric[]>
}

export const PLATFORM_META: Record<Platform, { label: string; color: string; icon: string }> = {
  facebook:  { label: 'Facebook',  color: '#1877F2', icon: 'F' },
  instagram: { label: 'Instagram', color: '#E1306C', icon: 'I' },
  threads:   { label: 'Threads',   color: '#000000', icon: 'T' },
  x:         { label: 'X',         color: '#000000', icon: 'X' },
  linkedin:  { label: 'LinkedIn',  color: '#0A66C2', icon: 'L' },
  tiktok:    { label: 'TikTok',    color: '#010101', icon: 'T' },
  pinterest: { label: 'Pinterest', color: '#E60023', icon: 'P' },
  bluesky:   { label: 'Bluesky',   color: '#0085FF', icon: 'B' },
  youtube:   { label: 'YouTube',   color: '#FF0000', icon: 'Y' },
}

export const ALL_PLATFORMS: Platform[] = [
  'facebook', 'instagram', 'threads', 'x', 'linkedin',
  'tiktok', 'pinterest', 'bluesky', 'youtube',
]

export const AVAILABLE_METRICS = [
  { id: 'impressions',     label: 'Impressions' },
  { id: 'reach',           label: 'Reach' },
  { id: 'engagements',     label: 'Engagements' },
  { id: 'engagement_rate', label: 'Engagement Rate' },
  { id: 'followers',       label: 'Followers' },
  { id: 'clicks',          label: 'Clicks' },
  { id: 'shares',          label: 'Shares' },
  { id: 'comments',        label: 'Comments' },
  { id: 'likes',           label: 'Likes' },
  { id: 'video_views',     label: 'Video Views' },
]
