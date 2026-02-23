'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { useMemo } from 'react'
import type { Platform, PlatformMetric } from '@/lib/types'
import { PLATFORM_META } from '@/lib/types'
import { formatNumber } from '@/lib/utils/format'

interface TrendChartProps {
  metrics: PlatformMetric[]
  selectedMetric: string
  platforms: Platform[]
}

export default function TrendChart({ metrics, selectedMetric, platforms }: TrendChartProps) {
  const data = useMemo(() => {
    const filtered = metrics.filter((m) => m.metric === selectedMetric)
    const byDate: Record<string, Record<string, number>> = {}

    filtered.forEach(({ date, platform, value }) => {
      if (!byDate[date]) byDate[date] = {}
      byDate[date][platform] = value
    })

    return Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({ date: date.slice(5), ...vals })) // strip year for brevity
  }, [metrics, selectedMetric])

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-400">
        Run a report to see trend data
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} />
        <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip formatter={(v: unknown) => formatNumber(Number(v))} />
        <Legend />
        {platforms.map((p) => (
          <Line
            key={p}
            type="monotone"
            dataKey={p}
            name={PLATFORM_META[p].label}
            stroke={PLATFORM_META[p].color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
