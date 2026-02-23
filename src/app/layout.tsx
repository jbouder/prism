import type { Metadata } from 'next'
import './globals.css'
import Sidebar from '@/components/layout/Sidebar'

export const metadata: Metadata = {
  title: 'Prism Analytics',
  description: 'Multi-platform analytics tracker',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex h-screen overflow-hidden bg-gray-50 antialiased">
        <Sidebar />
        <main className="flex flex-1 flex-col overflow-auto">{children}</main>
      </body>
    </html>
  )
}
