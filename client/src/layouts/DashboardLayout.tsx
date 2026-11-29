
import Sidebar from '../components/sidebar/Sidebar'
import type { PageName } from '../App'

interface DashboardLayoutProps {
  children: React.ReactNode
  currentPage: PageName
  onNavigate: (page: PageName) => void
}

export default function DashboardLayout({
  children,
  currentPage,
  onNavigate,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <div className="min-h-screen pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center border-b border-slate-200 bg-white px-8">
          <div>
            <h2 className="font-semibold text-slate-800">
              Legal Department
            </h2>
            <p className="text-xs text-slate-500">
              Case and Document Management Portal
            </p>
          </div>
        </header>

        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
