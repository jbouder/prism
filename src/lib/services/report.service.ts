import type { AggregatedInsights, InsightSummary, Platform, ReportParams, ReportResult } from '@/lib/types'
import { ConnectorRegistry } from '@/lib/connectors/registry'

export async function runReport(params: ReportParams): Promise<ReportResult> {
  const connectors = ConnectorRegistry.getAll(params.platforms)

  const metricResults = await Promise.all(
    connectors.map((c) =>
      c.fetchMetrics({
        startDate:   params.startDate,
        endDate:     params.endDate,
        metrics:     params.metrics,
        granularity: params.granularity,
      })
    )
  )

  return {
    id:        crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    params,
    metrics:   metricResults.flat(),
    insights:  [],
  }
}

export async function fetchAggregatedInsights(
  platforms: Platform[]
): Promise<AggregatedInsights> {
  const connectors = ConnectorRegistry.getAll(platforms)
  const insightResults: InsightSummary[] = await Promise.all(
    connectors.map((c) => c.fetchInsights())
  )

  const byPlatform = Object.fromEntries(
    insightResults.map((i) => [i.platform, i])
  ) as Record<Platform, InsightSummary>

  const totalReach       = insightResults.reduce((s, i) => s + i.reach, 0)
  const totalEngagements = insightResults.reduce((s, i) => s + i.engagements, 0)
  const totalFollowerGrowth = insightResults.reduce((s, i) => s + i.followersDelta, 0)
  const avgEngagementRate = insightResults.length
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
