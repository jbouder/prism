'use client'

import { useState, useEffect } from 'react'
import { CheckCircle2, KeyRound } from 'lucide-react'
import { PLATFORM_META } from '@/lib/types'

const CONNECTABLE: Array<'youtube'> = ['youtube']

type ConnectionMap = Partial<Record<string, boolean>>

export default function PlatformConnections() {
  const [connections, setConnections] = useState<ConnectionMap>({})
  const [loaded,      setLoaded]      = useState(false)

  useEffect(() => {
    fetch('/api/connections')
      .then((r) => r.json())
      .then(({ connections: c }) => { setConnections(c); setLoaded(true) })
      .catch(() => setLoaded(true))
  }, [])

  if (!loaded) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      {CONNECTABLE.map((platform) => {
        const meta        = PLATFORM_META[platform]
        const isConnected = !!connections[platform]

        if (isConnected) {
          return (
            <div
              key={platform}
              title={`${meta.label} API key configured`}
              className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-xs font-medium text-emerald-700">{meta.label}</span>
            </div>
          )
        }

        return (
          <div
            key={platform}
            title={`Add YOUTUBE_API_KEY and YOUTUBE_CHANNEL_ID to .env to enable real data`}
            className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 cursor-default"
          >
            <KeyRound className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-xs font-medium text-amber-700">{meta.label}: API key needed</span>
          </div>
        )
      })}
    </div>
  )
}
