
import { Bell, Menu } from 'lucide-react'
import Sidebar from '../components/sidebar/Sidebar'

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      <div className="min-h-screen pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
          <div>
            <h2 className="font-semibold text-slate-800">
              Legal Department
            </h2>
            <p className="text-xs text-slate-500">
              Case and Document Management Portal
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={20} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="h-9 w-9 rounded-full bg-slate-200" />
          </div>
        </header>

        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
