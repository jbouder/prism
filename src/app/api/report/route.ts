import { NextRequest, NextResponse } from 'next/server'
import { runReport, fetchAggregatedInsights, listReports, deleteAllReports } from '@/lib/services/report.service'
import type { ReportParams } from '@/lib/types'

// POST /api/report — run a new report and persist it
export async function POST(req: NextRequest) {
  try {
    const params: ReportParams = await req.json()

    if (!params.platforms?.length || !params.startDate || !params.endDate) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const [report, aggregated] = await Promise.all([
      runReport(params),
      fetchAggregatedInsights(params.platforms),
    ])

    return NextResponse.json({ report, aggregated })
  } catch (err) {
    console.error('[POST /api/report]', err)
    return NextResponse.json({ error: 'Failed to run report' }, { status: 500 })
  }
}

// DELETE /api/report — delete all reports
export async function DELETE() {
  try {
    const { count } = await deleteAllReports()
    return NextResponse.json({ deleted: count })
  } catch (err) {
    console.error('[DELETE /api/report]', err)
    return NextResponse.json({ error: 'Failed to delete reports' }, { status: 500 })
  }
}

// GET /api/report — list past report runs
export async function GET() {
  try {
    const reports = await listReports()
    return NextResponse.json({ reports })
  } catch (err) {
    console.error('[GET /api/report]', err)
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 })
  }
}
