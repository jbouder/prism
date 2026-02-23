import Header from '@/components/layout/Header'
import { FileText } from 'lucide-react'

export default function BlogTrackerPage() {
  return (
    <div className="flex flex-col">
      <Header
        title="Blog Tracker"
        subtitle="Analytics for your blog and content performance"
      />
      <div className="flex flex-1 items-center justify-center p-12">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="rounded-2xl bg-gray-100 p-5">
              <FileText className="h-10 w-10 text-gray-400" />
            </div>
          </div>
          <h2 className="text-lg font-semibold text-gray-700">Blog Tracker</h2>
          <p className="max-w-xs text-sm text-gray-500">
            Coming soon. Will support Google Analytics, Search Console, and
            WordPress data sources using the same connector architecture.
          </p>
          <div className="flex justify-center gap-2 pt-2 flex-wrap">
            {['Google Analytics', 'Search Console', 'WordPress', 'Ghost'].map((s) => (
              <span
                key={s}
                className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-500"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
