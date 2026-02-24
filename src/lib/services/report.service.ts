import 'server-only'
import type {
  AggregatedInsights,
  InsightSummary,
  Platform,
  ReportParams,
  ReportResult,
} from '@/lib/types'
import { ConnectorRegistry } from '@/lib/connectors/registry'
import { prisma } from '@/lib/db/client'

export async function runReport(params: ReportParams): Promise<ReportResult> {
  const connectors = ConnectorRegistry.getAll(params.platforms)

  const [metricResults, insightResults] = await Promise.all([
    Promise.all(
      connectors.map((c) =>
        c.fetchMetrics({
          startDate:   params.startDate,
          endDate:     params.endDate,
          metrics:     params.metrics,
          granularity: params.granularity,
        })
      )
    ),
    Promise.all(connectors.map((c) => c.fetchInsights())),
  ])

  const metrics  = metricResults.flat()
  const insights = insightResults

  const saved = await prisma.report.create({
    data: {
      platforms:    JSON.stringify(params.platforms),
      startDate:    params.startDate,
      endDate:      params.endDate,
      metrics:      JSON.stringify(params.metrics),
      granularity:  params.granularity,
      metricsData:  JSON.stringify(metrics),
      insightsData: JSON.stringify(insights),
    },
  })

  return {
    id:        saved.id,
    createdAt: saved.createdAt.toISOString(),
    params,
    metrics,
    insights,
  }
}

export async function fetchAggregatedInsights(
  platforms: Platform[]
): Promise<AggregatedInsights> {
  const connectors = ConnectorRegistry.getAll(platforms)
  const insightResults: InsightSummary[] = await Promise.all(
    connectors.map((c) => c.fetchInsights())
  )
  return aggregateInsights(insightResults)
}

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

export async function deleteReport(id: string) {
  return prisma.report.delete({ where: { id } })
}

export async function deleteAllReports() {
  return prisma.report.deleteMany({})
}

export async function listReports() {
  const rows = await prisma.report.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: {
      id:          true,
      createdAt:   true,
      platforms:   true,
      startDate:   true,
      endDate:     true,
      metrics:     true,
      granularity: true,
    },
  })

  return rows.map((r) => ({
    id:          r.id,
    createdAt:   r.createdAt.toISOString(),
    platforms:   JSON.parse(r.platforms) as Platform[],
    startDate:   r.startDate,
    endDate:     r.endDate,
    metrics:     JSON.parse(r.metrics) as string[],
    granularity: r.granularity,
  }))
}

export async function getReport(id: string): Promise<ReportResult | null> {
  const row = await prisma.report.findUnique({ where: { id } })
  if (!row) return null

  const params: ReportParams = {
    platforms:   JSON.parse(row.platforms),
    startDate:   row.startDate,
    endDate:     row.endDate,
    metrics:     JSON.parse(row.metrics),
    granularity: row.granularity as ReportParams['granularity'],
  }

  return {
    id:        row.id,
    createdAt: row.createdAt.toISOString(),
    params,
    metrics:   JSON.parse(row.metricsData),
    insights:  JSON.parse(row.insightsData),
  }
}
