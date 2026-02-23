'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

export default function ClearHistoryButton() {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [clearing, setClearing]     = useState(false)

  async function handleClear() {
    setClearing(true)
    try {
      await fetch('/api/report', { method: 'DELETE' })
      router.refresh()
    } finally {
      setClearing(false)
      setConfirming(false)
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
        <span className="text-xs font-medium text-red-700">Delete all reports? This cannot be undone.</span>
        <button
          onClick={handleClear}
          disabled={clearing}
          className="cursor-pointer rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition-colors"
        >
          {clearing ? 'Deleting…' : 'Delete all'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={clearing}
          className="cursor-pointer rounded-md border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="cursor-pointer flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors shadow-sm"
    >
      <Trash2 className="h-3.5 w-3.5" />
      Clear all data
    </button>
  )
}
