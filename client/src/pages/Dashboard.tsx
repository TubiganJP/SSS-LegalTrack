import {
  AlertCircle,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  FileText,
  Files,
  Plus,
  Upload,
} from 'lucide-react'

import StatCard from '../components/dashboard/StatCard'
import RecentCases from '../components/dashboard/RecentCases'
import type { LegalCase } from '../types/legalCase'
import type { LegalDocument } from '../types/legalDocument'

interface DashboardProps {
  cases: LegalCase[]
  documents: LegalDocument[]
  onNavigate: (page: 'Case Management' | 'Document Management') => void
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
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
  cases,
  documents,
  onNavigate,
}: DashboardProps) {
  const pendingCases = cases.filter((item) => item.status === 'Pending').length
  const completedCases = cases.filter((item) => item.status === 'Completed').length

  const casesRequiringAttention = [...cases]
    .filter((item) => item.status === 'Pending' || item.status === 'For Correction')
    .sort(
      (a, b) =>
        new Date(b.dateFiled).getTime() - new Date(a.dateFiled).getTime(),
    )
    .slice(0, 4)

  const recentDocuments = [...documents]
    .sort(
      (a, b) =>
        new Date(b.dateUploaded).getTime() - new Date(a.dateUploaded).getTime(),
    )
    .slice(0, 5)

  const statistics = [
    {
      title: 'Total Cases',
      value: String(cases.length),
      description: 'All registered legal cases',
      icon: BriefcaseBusiness,
      iconColor: 'text-blue-700',
      iconBackground: 'bg-blue-50',
    },
    {
      title: 'Pending Cases',
      value: String(pendingCases),
      description: 'Cases awaiting further action',
      icon: Clock,
      iconColor: 'text-orange-700',
      iconBackground: 'bg-orange-50',
    },
    {
      title: 'Completed Cases',
      value: String(completedCases),
      description: 'Cases marked as completed',
      icon: CheckCircle2,
      iconColor: 'text-green-700',
      iconBackground: 'bg-green-50',
    },
    {
      title: 'Registered Documents',
      value: String(documents.length),
      description: 'Document records in the system',
      icon: Files,
      iconColor: 'text-purple-700',
      iconBackground: 'bg-purple-50',
    },
  ]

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
            cases={cases}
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
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-purple-700" />
              <h2 className="font-semibold text-slate-900">
                Recent Document Activity
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Recently registered documents and reference materials
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('Document Management')}
            className="text-sm font-medium text-blue-900 hover:underline"
          >
            View all documents
          </button>
        </div>

        {recentDocuments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Document</th>
                  <th className="px-5 py-3 font-semibold">Reference No.</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Date Uploaded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentDocuments.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {item.title}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {item.referenceNumber}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {item.category}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDate(item.dateUploaded)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-5 text-sm text-slate-500">
            No documents have been registered yet.
          </p>
        )}
      </section>
    </div>
  )
}
