import { NextRequest, NextResponse } from 'next/server'
import { getReport } from '@/lib/services/report.service'

// GET /api/report/:id — fetch a specific persisted report
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const report = await getReport(id)
    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }
    return NextResponse.json({ report })
  } catch (err) {
    console.error('[GET /api/report/:id]', err)
    return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 })
  }
}
