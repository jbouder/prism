import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { listReports } from '@/lib/services/report.service'
import Header from '@/components/layout/Header'
import ReportHistoryTable from '@/components/social-tracker/history/ReportHistoryTable'
import ClearHistoryButton from '@/components/social-tracker/history/ClearHistoryButton'

export const dynamic = 'force-dynamic'

export default async function HistoryPage() {
  const reports = await listReports()

  return (
    <div className="flex flex-col">
      <Header
        title="Report History"
        subtitle="Past report runs — click any row to reload it into the dashboard"
        actions={
          <>
            <Link
              href="/social-tracker"
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
            {reports.length > 0 && <ClearHistoryButton />}
          </>
        }
      />
      <div className="p-6">
        <ReportHistoryTable reports={reports} />
      </div>
    </div>
  )
}
