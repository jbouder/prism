'use client'

import { ALL_PLATFORMS, PLATFORM_META, type Platform } from '@/lib/types'
import { cn } from '@/lib/utils/cn'

interface PlatformToggleProps {
  selected: Platform[]
  onChange: (platforms: Platform[]) => void
}

export default function PlatformToggle({ selected, onChange }: PlatformToggleProps) {
  function toggle(p: Platform) {
    if (selected.includes(p)) {
      if (selected.length === 1) return // keep at least one
      onChange(selected.filter((x) => x !== p))
    } else {
      onChange([...selected, p])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {ALL_PLATFORMS.map((p) => {
        const active = selected.includes(p)
        const meta = PLATFORM_META[p]
        return (
          <button
            key={p}
            onClick={() => toggle(p)}
            className={cn(
              'cursor-pointer flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              active
                ? 'border-transparent text-white'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            )}
            style={active ? { backgroundColor: meta.color } : undefined}
          >
            {meta.label}
          </button>
        )
      })}
    </div>
  )
}
