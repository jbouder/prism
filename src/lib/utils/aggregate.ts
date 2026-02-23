import type { AggregatedInsights, InsightSummary, Platform } from '@/lib/types'

/**
 * Client-safe aggregation — mirrors the server-side aggregateInsights()
 * in report.service.ts without any server-only imports.
 */
export function aggregateInsights(insightResults: InsightSummary[]): AggregatedInsights {
  const byPlatform = Object.fromEntries(
    insightResults.map((i) => [i.platform, i])
  ) as Record<Platform, InsightSummary>

  const totalReach          = insightResults.reduce((s, i) => s + i.reach, 0)
  const totalEngagements    = insightResults.reduce((s, i) => s + i.engagements, 0)
  const totalFollowerGrowth = insightResults.reduce((s, i) => s + i.followersDelta, 0)
  const avgEngagementRate   = insightResults.length
    ? insightResults.reduce((s, i) => s + i.engagementRate, 0) / insightResults.length
    : 0

  const topPlatform = insightResults.reduce((best, cur) =>
    cur.reach > (best?.reach ?? 0) ? cur : best
  ).platform

  return {
    totalReach,
    totalEngagements,
    avgEngagementRate,
    totalFollowerGrowth,
    topPlatform,
    byPlatform,
  }
}
