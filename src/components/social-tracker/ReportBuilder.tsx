'use client'

import { useState } from 'react'
import { AVAILABLE_METRICS, type Granularity, type Platform, type ReportParams } from '@/lib/types'
import { cn } from '@/lib/utils/cn'
import PlatformToggle from './PlatformToggle'
import { Play, Clock } from 'lucide-react'
import { subDays, format } from 'date-fns'
import Link from 'next/link'

const PRESETS = [
  { label: 'Last 7d',  days: 7 },
  { label: 'Last 30d', days: 30 },
  { label: 'Last 90d', days: 90 },
]

const DEFAULT_METRICS = ['impressions', 'reach', 'engagements', 'engagement_rate', 'followers']

interface ReportBuilderProps {
  onRun: (params: ReportParams) => void
  loading?: boolean
}

export default function ReportBuilder({ onRun, loading }: ReportBuilderProps) {
  const today = new Date()
  const [platforms, setPlatforms] = useState<Platform[]>([
    'facebook', 'instagram', 'x', 'linkedin', 'youtube',
  ])
  const [startDate, setStartDate] = useState(format(subDays(today, 30), 'yyyy-MM-dd'))
  const [endDate, setEndDate]     = useState(format(today, 'yyyy-MM-dd'))
  const [metrics, setMetrics]     = useState<string[]>(DEFAULT_METRICS)
  const [granularity, setGranularity] = useState<Granularity>('day')

  function applyPreset(days: number) {
    setStartDate(format(subDays(today, days), 'yyyy-MM-dd'))
    setEndDate(format(today, 'yyyy-MM-dd'))
  }

  function toggleMetric(id: string) {
    setMetrics((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((m) => m !== id) : prev) : [...prev, id]
    )
  }

  function handleRun() {
    onRun({ platforms, startDate, endDate, metrics, granularity })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-5">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Report Builder</h2>

      {/* Date range */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-500">Date Range</label>
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.days}
              onClick={() => applyPreset(p.days)}
              className="rounded-md border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
            >
              {p.label}
            </button>
          ))}
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <span className="text-xs text-gray-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Granularity */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-500">Granularity</label>
        <div className="flex gap-2">
          {(['day', 'week', 'month'] as Granularity[]).map((g) => (
            <button
              key={g}
              onClick={() => setGranularity(g)}
              className={cn(
                'rounded-md border px-3 py-1 text-xs font-medium capitalize transition-colors',
                granularity === g
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              )}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Platforms */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-500">Platforms</label>
        <PlatformToggle selected={platforms} onChange={setPlatforms} />
      </div>

      {/* Metrics */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-gray-500">Metrics</label>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_METRICS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => toggleMetric(id)}
              className={cn(
                'rounded-md border px-3 py-1 text-xs font-medium transition-colors',
                metrics.includes(id)
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleRun}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          <Play className="h-3.5 w-3.5" />
          {loading ? 'Running…' : 'Run Report'}
        </button>
        <Link
          href="/social-tracker/history"
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <Clock className="h-3.5 w-3.5" />
          History
        </Link>
      </div>
    </div>
  )
}
