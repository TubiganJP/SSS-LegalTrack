import {
  LayoutDashboard,
  FolderKanban,
  Workflow,
  Search,
  ChartNoAxesCombined,
  Settings,
  Scale,
} from 'lucide-react'
import { FileText } from 'lucide-react'
import type { PageName } from '../../App'

interface SidebarProps {
  currentPage: PageName
  onNavigate: (page: PageName) => void
}

const navigation = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'MANAGEMENT',
    items: [
      { label: 'Case Management', icon: FolderKanban },
      { label: 'Document Routing', icon: Workflow },
      { label: 'Legal Document Search', icon: Search },
      { label: 'Document Management', icon: FileText },
    ],
  },
  {
    title: 'REPORTS',
    items: [
      { label: 'Reports & Analytics', icon: ChartNoAxesCombined },
    ],
  },
]

export default function Sidebar({
  currentPage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-900 text-white">
          <Scale size={23} />
        </div>

        <div>
          <h1 className="text-lg font-bold text-slate-900">
            LegalTrack
          </h1>
          <p className="text-xs text-slate-500">
            SSS Legal Department
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
        {navigation.map((section) => (
          <div key={section.title}>
            <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-slate-400">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                const isSupported =
                  item.label === 'Dashboard' ||
                  item.label === 'Case Management' ||
                  item.label === 'Document Routing' ||
                  item.label === 'Document Management' ||
                  item.label === 'Reports & Analytics' ||
                  item.label === 'Legal Document Search'

                const active = item.label === currentPage

                return (
                  <button
                    key={item.label}
                    disabled={!isSupported}
                    onClick={() => {
                      if (isSupported) {
                        onNavigate(item.label as PageName)
                      }
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                      active
                        ? 'bg-blue-900 text-white shadow-sm'
                        : isSupported
                          ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          : 'cursor-not-allowed text-slate-300'
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400">
          <Settings size={19} />
          Settings
        </div>

        <div className="mt-4 flex items-center gap-3 border-t border-slate-100 px-2 pt-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-900">
            AD
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Demo Administrator
            </p>
            <p className="text-xs text-slate-500">
              System Administrator
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}