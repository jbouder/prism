'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Users,
  Eye,
  Heart,
  TrendingUp,
  Download,
  BarChart2,
  Play,
  Clock,
  X,
} from 'lucide-react'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import PlatformConnections from '@/components/social-tracker/PlatformConnections'
import InsightCard from '@/components/social-tracker/InsightCard'
import ReportBuilder from '@/components/social-tracker/ReportBuilder'
import TrendChart from '@/components/social-tracker/TrendChart'
import CompareChart from '@/components/social-tracker/CompareChart'
import DistributionChart from '@/components/social-tracker/DistributionChart'
import MetricsTable from '@/components/social-tracker/MetricsTable'
import type {
  AggregatedInsights,
  Platform,
  PlatformMetric,
  ReportParams,
} from '@/lib/types'
import { PLATFORM_META } from '@/lib/types'
import { exportToExcel } from '@/lib/services/export.service'
import { formatNumber } from '@/lib/utils/format'
import { aggregateInsights } from '@/lib/utils/aggregate'

type CompareMetric = 'reach' | 'engagements' | 'impressions' | 'followers'
const TREND_METRIC_OPTIONS = [
  'followers', 'impressions', 'reach', 'engagements', 'engagement_rate',
]

export default function SocialTrackerPage() {
  return (
    <Suspense>
      <SocialTrackerDashboard />
    </Suspense>
  )
}

function SocialTrackerDashboard() {
  const searchParams = useSearchParams()
  const reportId     = searchParams.get('reportId')

  const [showBuilder, setShowBuilder]     = useState(false)
  const [loading, setLoading]             = useState(false)
  const [exporting, setExporting]         = useState(false)
  const [metrics, setMetrics]             = useState<PlatformMetric[]>([])
  const [insights, setInsights]           = useState<AggregatedInsights | null>(null)
  const [lastParams, setLastParams]       = useState<ReportParams | null>(null)
  const [trendMetric, setTrendMetric]     = useState('followers')
  const [compareMetric, setCompareMetric] = useState<CompareMetric>('followers')
  const [error, setError]                 = useState<string | null>(null)

  function loadReport(id: string) {
    setLoading(true)
    setError(null)
    fetch(`/api/report/${id}`)
      .then((r) => r.json())
      .then(({ report }) => {
        if (!report) throw new Error('Report not found')
        setMetrics(report.metrics)
        setInsights(aggregateInsights(report.insights))
        setLastParams(report.params)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  // Load specific report from history link
  useEffect(() => {
    if (reportId) loadReport(reportId)
  }, [reportId])

  // On first load with no reportId, load the most recent report if one exists
  useEffect(() => {
    if (reportId) return
    fetch('/api/report')
      .then((r) => r.json())
      .then(({ reports }) => {
        if (reports?.length) loadReport(reports[0].id)
      })
      .catch(() => {/* no history yet — silent */})
  }, [])

  async function handleRunReport(params: ReportParams) {
    setShowBuilder(false)
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/report', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(params),
      })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const { report, aggregated } = await res.json()
      setMetrics(report.metrics)
      setInsights(aggregated)
      setLastParams(params)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to run report')
    } finally {
      setLoading(false)
    }
  }

  async function handleExport() {
    if (!insights || !lastParams) return
    setExporting(true)
    try {
      await exportToExcel(metrics, insights, lastParams)
    } finally {
      setExporting(false)
    }
  }

  const activePlatforms: Platform[] = lastParams?.platforms ?? []

  return (
    <div className="flex flex-col">
      <Header
        title="Social Tracker"
        subtitle="Aggregate analytics across your social platforms"
        actions={
          <>
            <button
              onClick={() => setShowBuilder(true)}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Play className="h-3.5 w-3.5" />
              Run Report
            </button>
            <Link
              href="/social-tracker/history"
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Clock className="h-3.5 w-3.5" />
              History
            </Link>
            {insights && (
              <button
                onClick={handleExport}
                disabled={exporting}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 transition-colors shadow-sm"
              >
                <Download className="h-4 w-4" />
                {exporting ? 'Exporting…' : 'Export to Excel'}
              </button>
            )}
          </>
        }
      />

      <div className="flex-1 space-y-6 p-6">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Insight Cards + banner — dimmed while loading */}
        <div className={loading ? 'pointer-events-none opacity-50 transition-opacity duration-150' : 'transition-opacity duration-150'}>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            <InsightCard
              label="Total Reach"
              value={insights?.totalReach ?? 0}
              delta={insights ? Math.round(insights.totalReach * 0.08) : undefined}
              icon={<Eye className="h-5 w-5 text-indigo-600" />}
              iconBg="bg-indigo-100"
            />
            <InsightCard
              label="Total Engagements"
              value={insights?.totalEngagements ?? 0}
              delta={insights ? Math.round(insights.totalEngagements * 0.12) : undefined}
              icon={<Heart className="h-5 w-5 text-rose-500" />}
              iconBg="bg-rose-100"
            />
            <InsightCard
              label="Avg. Engagement Rate"
              value={insights?.avgEngagementRate ?? 0}
              format="percent"
              icon={<TrendingUp className="h-5 w-5 text-emerald-600" />}
              iconBg="bg-emerald-100"
            />
            <InsightCard
              label="Follower Growth"
              value={insights?.totalFollowerGrowth ?? 0}
              icon={<Users className="h-5 w-5 text-amber-600" />}
              iconBg="bg-amber-100"
            />
          </div>

          {/* Top Platform banner */}
          {insights && (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-5 py-3">
              <BarChart2 className="h-5 w-5 text-indigo-600" />
              <span className="text-sm font-medium text-indigo-800">
                Top platform this period:{' '}
                <strong>{PLATFORM_META[insights.topPlatform].label}</strong>
                {' '}with {formatNumber(insights.byPlatform[insights.topPlatform]?.reach ?? 0)} reach
              </span>
            </div>
          )}
        </div>

        {/* Charts + table — dimmed while loading */}
        <div className={loading ? 'space-y-4 pointer-events-none opacity-50 transition-opacity duration-150' : 'space-y-4 transition-opacity duration-150'}>

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-700">Trend Over Time</h3>
              <select
                value={trendMetric}
                onChange={(e) => setTrendMetric(e.target.value)}
                className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {TREND_METRIC_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
            <TrendChart
              metrics={metrics}
              selectedMetric={trendMetric}
              platforms={activePlatforms}
            />
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-gray-700">Reach Distribution</h3>
            <DistributionChart insights={insights} />
          </div>
        </div>

        {/* Platform comparison bar chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">Platform Comparison</h3>
            <select
              value={compareMetric}
              onChange={(e) => setCompareMetric(e.target.value as CompareMetric)}
              className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="followers">Followers</option>
              <option value="reach">Reach</option>
              <option value="engagements">Engagements</option>
              <option value="impressions">Impressions</option>
            </select>
          </div>
          <CompareChart insights={insights} metric={compareMetric} />
        </div>

        {/* Metrics table */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 px-5 py-4">
            <h3 className="text-sm font-semibold text-gray-700">Metrics by Platform</h3>
          </div>
          <MetricsTable insights={insights} />
        </div>

        </div>{/* end loading wrapper */}
      </div>

      {/* Report Builder modal */}
      {showBuilder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={(e) => { if (e.target === e.currentTarget) setShowBuilder(false) }}
        >
          <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-base font-semibold text-gray-900">Build Report</h2>
              <button
                onClick={() => setShowBuilder(false)}
                className="cursor-pointer rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6">
              <ReportBuilder onRun={handleRunReport} loading={loading} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
