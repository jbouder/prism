import type { AggregatedInsights, Platform, PlatformMetric, ReportParams } from '@/lib/types'
import { PLATFORM_META } from '@/lib/types'

/**
 * Builds and triggers a .xlsx download in the browser.
 * Uses exceljs loaded dynamically to keep the bundle light on server.
 */
export async function exportToExcel(
  metrics: PlatformMetric[],
  insights: AggregatedInsights,
  params: ReportParams
): Promise<void> {
  const ExcelJS = (await import('exceljs')).default
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Prism Analytics'
  workbook.created = new Date()

  // — Summary sheet —
  const summarySheet = workbook.addWorksheet('Summary')
  summarySheet.columns = [
    { header: 'Platform',         key: 'platform',        width: 16 },
    { header: 'Followers',        key: 'followers',        width: 14 },
    { header: 'Follower Growth',  key: 'followersDelta',   width: 16 },
    { header: 'Reach',            key: 'reach',            width: 14 },
    { header: 'Impressions',      key: 'impressions',      width: 14 },
    { header: 'Engagements',      key: 'engagements',      width: 14 },
    { header: 'Engagement Rate',  key: 'engagementRate',   width: 16 },
  ]
  summarySheet.getRow(1).font = { bold: true }

  params.platforms.forEach((p) => {
    const ins = insights.byPlatform[p]
    if (!ins) return
    summarySheet.addRow({
      platform:       PLATFORM_META[p].label,
      followers:      ins.followers,
      followersDelta: ins.followersDelta,
      reach:          ins.reach,
      impressions:    ins.impressions,
      engagements:    ins.engagements,
      engagementRate: `${ins.engagementRate.toFixed(2)}%`,
    })
  })

  // — Per-platform metric sheets —
  const platforms = [...new Set(metrics.map((m) => m.platform))] as Platform[]
  platforms.forEach((platform) => {
    const sheet = workbook.addWorksheet(PLATFORM_META[platform].label)
    sheet.columns = [
      { header: 'Date',   key: 'date',   width: 14 },
      { header: 'Metric', key: 'metric', width: 20 },
      { header: 'Value',  key: 'value',  width: 14 },
    ]
    sheet.getRow(1).font = { bold: true }
    metrics
      .filter((m) => m.platform === platform)
      .forEach((m) => sheet.addRow(m))
  })

  // Trigger download
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `prism-report-${params.startDate}-${params.endDate}.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}
