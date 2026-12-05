import {
  AlertCircle,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  Files,
  Plus,
  Upload,
} from 'lucide-react'

import StatCard from '../components/dashboard/StatCard'
import RecentCases from '../components/dashboard/RecentCases'
import type { DashboardSummary } from '../services/legalTrackApi'

interface DashboardProps {
  summary: DashboardSummary | null
  loading: boolean
  error: string
  onRetry: () => void
  onNavigate: (page: 'Case Management' | 'Document Management') => void
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'Completed':
      return 'bg-green-100 text-green-700'
    case 'For Correction':
      return 'bg-orange-100 text-orange-700'
    case 'Under Review':
      return 'bg-blue-100 text-blue-700'
    default:
      return 'bg-yellow-100 text-yellow-700'
  }
}

export default function Dashboard({
  summary,
  loading,
  error,
  onRetry,
  onNavigate,
}: DashboardProps) {
  const casesRequiringAttention = (summary?.recentCases ?? [])
    .filter((item) => item.status === 'Pending' || item.status === 'For Correction')
    .slice(0, 4)

  const statistics = [
    {
      title: 'Total Cases',
      value: String(summary?.totalCases ?? 0),
      description: 'All registered legal cases',
      icon: BriefcaseBusiness,
      iconColor: 'text-blue-700',
      iconBackground: 'bg-blue-50',
    },
    {
      title: 'Pending Cases',
      value: String(summary?.casesByStatus.Pending ?? 0),
      description: 'Cases awaiting further action',
      icon: Clock,
      iconColor: 'text-orange-700',
      iconBackground: 'bg-orange-50',
    },
    {
      title: 'Completed Cases',
      value: String(summary?.casesByStatus.Completed ?? 0),
      description: 'Cases marked as completed',
      icon: CheckCircle2,
      iconColor: 'text-green-700',
      iconBackground: 'bg-green-50',
    },
    {
      title: 'Registered Documents',
      value: String(summary?.totalDocuments ?? 0),
      description: 'Document records in the system',
      icon: Files,
      iconColor: 'text-purple-700',
      iconBackground: 'bg-purple-50',
    },
  ]

  if (loading) {
    return <div className="flex min-h-[400px] items-center justify-center"><div className="text-center"><div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" /><p className="text-sm text-slate-500">Loading dashboard data...</p></div></div>
  }

  if (error || !summary) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6"><h2 className="font-semibold text-red-700">Dashboard data unavailable</h2><p className="mt-2 text-sm text-red-600">{error || 'Unable to load dashboard data.'}</p><button type="button" onClick={onRetry} className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">Retry</button></div>
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome to SSS LegalTrack. Here's your department overview.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('Document Management')}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Upload size={17} />
            Upload Document
          </button>

          <button
            type="button"
            onClick={() => onNavigate('Case Management')}
            className="flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
          >
            <Plus size={17} />
            Register New Case
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentCases
            cases={summary.recentCases.map((item) => ({ ...item, description: '' }))}
            onViewAll={() => onNavigate('Case Management')}
          />
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="text-orange-600" />
              <h2 className="font-semibold text-slate-900">
                Cases Requiring Attention
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Pending and returned cases
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {casesRequiringAttention.length > 0 ? (
              casesRequiringAttention.map((item) => (
                <div key={item.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-blue-900">
                        {item.id}
                      </p>
                      <p className="mt-1 truncate text-sm font-medium text-slate-800">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Assigned to {item.assignedTo}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="p-5 text-sm text-slate-500">
              No pending or correction cases at the moment.
              </p>
            )}
          </div>

          <div className="border-t border-slate-200 p-4">
            <button
              type="button"
              onClick={() => onNavigate('Case Management')}
              className="text-sm font-medium text-blue-900 hover:underline"
            >
              Open Case Management
            </button>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2"><Files size={18} className="text-purple-700" /><h2 className="font-semibold text-slate-900">Documents by Review Status</h2></div>
            <p className="mt-1 text-sm text-slate-500">Registered documents grouped by their current review status</p>
          </div>
          <button type="button" onClick={() => onNavigate('Document Management')} className="text-sm font-medium text-blue-900 hover:underline">View all documents</button>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(summary.documentsByReviewStatus).map(([status, count]) => (
            <div key={status} className="rounded-lg bg-slate-50 p-4"><p className="text-sm text-slate-500">{status}</p><p className="mt-2 text-2xl font-bold text-slate-900">{count}</p></div>
          ))}
        </div>
      </section>
    </div>
  )
}
