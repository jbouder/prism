'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { useMemo } from 'react'
import type { AggregatedInsights } from '@/lib/types'
import { PLATFORM_META } from '@/lib/types'
import { formatNumber } from '@/lib/utils/format'

interface CompareChartProps {
  insights: AggregatedInsights | null
  metric: 'reach' | 'engagements' | 'impressions' | 'followers'
}

const METRIC_LABELS = {
  reach:        'Reach',
  engagements:  'Engagements',
  impressions:  'Impressions',
  followers:    'Followers',
}

export default function CompareChart({ insights, metric }: CompareChartProps) {
  const data = useMemo(() => {
    if (!insights) return []
    return Object.entries(insights.byPlatform).map(([p, ins]) => ({
      name:  PLATFORM_META[p as keyof typeof PLATFORM_META].label,
      value: ins[metric],
      color: PLATFORM_META[p as keyof typeof PLATFORM_META].color,
    }))
  }, [insights, metric])

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-400">
        Run a report to see comparison data
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} />
        <YAxis tickFormatter={formatNumber} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter={(v: any) => [formatNumber(Number(v)), METRIC_LABELS[metric]]}
          cursor={{ fill: '#f3f4f6' }}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
