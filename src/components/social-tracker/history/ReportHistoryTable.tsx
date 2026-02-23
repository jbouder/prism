'use client'

import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import type { Platform } from '@/lib/types'
import { PLATFORM_META } from '@/lib/types'
import { Clock, ChevronRight } from 'lucide-react'

interface ReportSummary {
  id:          string
  createdAt:   string
  platforms:   Platform[]
  startDate:   string
  endDate:     string
  metrics:     string[]
  granularity: string
}

interface ReportHistoryTableProps {
  reports: ReportSummary[]
}

export default function ReportHistoryTable({ reports }: ReportHistoryTableProps) {
  const router = useRouter()

  if (!reports.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
        <Clock className="mb-3 h-8 w-8 text-gray-300" />
        <p className="text-sm font-medium text-gray-500">No reports yet</p>
        <p className="mt-1 text-xs text-gray-400">
          Run a report from the Social Tracker to see history here.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Run At
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Date Range
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Platforms
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Metrics
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Granularity
            </th>
            <th className="w-10" />
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => (
            <tr
              key={r.id}
              onClick={() => router.push(`/social-tracker?reportId=${r.id}`)}
              className="cursor-pointer border-b border-gray-100 hover:bg-indigo-50 transition-colors last:border-0"
            >
              <td className="px-5 py-3 text-gray-700 whitespace-nowrap">
                {format(new Date(r.createdAt), 'MMM d, yyyy h:mm a')}
              </td>
              <td className="px-5 py-3 text-gray-700 whitespace-nowrap">
                {r.startDate} → {r.endDate}
              </td>
              <td className="px-5 py-3">
                <div className="flex flex-wrap gap-1">
                  {r.platforms.map((p) => (
                    <span
                      key={p}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: PLATFORM_META[p].color }}
                      title={PLATFORM_META[p].label}
                    >
                      {PLATFORM_META[p].icon}
                    </span>
                  ))}
                </div>
              </td>
              <td className="px-5 py-3 text-gray-500 text-xs">
                {r.metrics.slice(0, 3).join(', ')}
                {r.metrics.length > 3 && ` +${r.metrics.length - 3}`}
              </td>
              <td className="px-5 py-3 text-gray-500 capitalize">{r.granularity}</td>
              <td className="px-3 py-3 text-gray-400">
                <ChevronRight className="h-4 w-4" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
