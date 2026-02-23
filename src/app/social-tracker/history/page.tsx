import { listReports } from '@/lib/services/report.service'
import Header from '@/components/layout/Header'
import ReportHistoryTable from '@/components/social-tracker/history/ReportHistoryTable'

export const dynamic = 'force-dynamic'

export default async function HistoryPage() {
  const reports = await listReports()

  return (
    <div className="flex flex-col">
      <Header
        title="Report History"
        subtitle="Past report runs — click any row to reload it into the dashboard"
      />
      <div className="p-6">
        <ReportHistoryTable reports={reports} />
      </div>
    </div>
  )
}
