'use client'

import { useMemo, useState } from 'react'
import type { AggregatedInsights } from '@/lib/types'
import { PLATFORM_META } from '@/lib/types'
import { formatNumber, formatPercent } from '@/lib/utils/format'
import { ArrowUpDown } from 'lucide-react'

type SortKey = 'platform' | 'followers' | 'reach' | 'impressions' | 'engagements' | 'engagementRate'
type SortDir = 'asc' | 'desc'

interface MetricsTableProps {
  insights: AggregatedInsights | null
}

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'platform',       label: 'Platform' },
  { key: 'followers',      label: 'Followers' },
  { key: 'reach',          label: 'Reach' },
  { key: 'impressions',    label: 'Impressions' },
  { key: 'engagements',    label: 'Engagements' },
  { key: 'engagementRate', label: 'Eng. Rate' },
]

export default function MetricsTable({ insights }: MetricsTableProps) {
  const [sortKey, setSortKey]   = useState<SortKey>('reach')
  const [sortDir, setSortDir]   = useState<SortDir>('desc')

  const rows = useMemo(() => {
    if (!insights) return []
    const base = Object.values(insights.byPlatform)
    return [...base].sort((a, b) => {
      const av = sortKey === 'platform' ? PLATFORM_META[a.platform].label : a[sortKey]
      const bv = sortKey === 'platform' ? PLATFORM_META[b.platform].label : b[sortKey]
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [insights, sortKey, sortDir])

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  if (!rows.length) {
    return (
      <div className="flex h-32 items-center justify-center text-sm text-gray-400">
        Run a report to see metrics
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            {COLUMNS.map(({ key, label }) => (
              <th
                key={key}
                onClick={() => handleSort(key)}
                className="cursor-pointer whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide hover:text-gray-700 select-none"
              >
                <span className="flex items-center gap-1">
                  {label}
                  <ArrowUpDown className="h-3 w-3 opacity-50" />
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((ins) => {
            const meta = PLATFORM_META[ins.platform]
            return (
              <tr
                key={ins.platform}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: meta.color }}
                    >
                      {meta.icon}
                    </span>
                    <span className="font-medium text-gray-800">{meta.label}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-700">{formatNumber(ins.followers)}</td>
                <td className="px-4 py-3 text-gray-700">{formatNumber(ins.reach)}</td>
                <td className="px-4 py-3 text-gray-700">{formatNumber(ins.impressions)}</td>
                <td className="px-4 py-3 text-gray-700">{formatNumber(ins.engagements)}</td>
                <td className="px-4 py-3 text-gray-700">{formatPercent(ins.engagementRate)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
