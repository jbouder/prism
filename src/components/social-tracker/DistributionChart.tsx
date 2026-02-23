'use client'

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useMemo } from 'react'
import type { AggregatedInsights } from '@/lib/types'
import { PLATFORM_META } from '@/lib/types'
import { formatNumber } from '@/lib/utils/format'

interface DistributionChartProps {
  insights: AggregatedInsights | null
}

export default function DistributionChart({ insights }: DistributionChartProps) {
  const data = useMemo(() => {
    if (!insights) return []
    return Object.entries(insights.byPlatform).map(([p, ins]) => ({
      name:  PLATFORM_META[p as keyof typeof PLATFORM_META].label,
      value: ins.reach,
      color: PLATFORM_META[p as keyof typeof PLATFORM_META].color,
    }))
  }, [insights])

  if (!data.length) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-400">
        Run a report to see distribution
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(v: unknown) => formatNumber(Number(v))} />
        <Legend iconSize={10} iconType="circle" />
      </PieChart>
    </ResponsiveContainer>
  )
}
