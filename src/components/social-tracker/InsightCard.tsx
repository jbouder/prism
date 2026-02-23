import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { formatNumber, formatPercent } from '@/lib/utils/format'

interface InsightCardProps {
  label: string
  value: number | string
  delta?: number
  deltaLabel?: string
  format?: 'number' | 'percent' | 'raw'
  icon: React.ReactNode
  iconBg?: string
}

export default function InsightCard({
  label,
  value,
  delta,
  deltaLabel = 'vs prior period',
  format = 'number',
  icon,
  iconBg = 'bg-indigo-100',
}: InsightCardProps) {
  const displayValue =
    format === 'percent'
      ? formatPercent(Number(value))
      : format === 'number'
      ? formatNumber(Number(value))
      : value

  const positive = delta === undefined || delta >= 0

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{displayValue}</p>
        </div>
        <div className={cn('rounded-lg p-2', iconBg)}>{icon}</div>
      </div>

      {delta !== undefined && (
        <div className="mt-3 flex items-center gap-1.5">
          {positive ? (
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
          )}
          <span
            className={cn(
              'text-xs font-medium',
              positive ? 'text-emerald-600' : 'text-red-600'
            )}
          >
            {positive ? '+' : ''}{formatNumber(Math.abs(delta))}
          </span>
          <span className="text-xs text-gray-400">{deltaLabel}</span>
        </div>
      )}
    </div>
  )
}
