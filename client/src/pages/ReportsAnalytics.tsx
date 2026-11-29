
import { useMemo } from 'react'
import {
  BriefcaseBusiness,
  Clock,
  CheckCircle,
  FileText,
  AlertCircle,
  Building2,
  FolderOpen,
} from 'lucide-react'
import type { LegalCase } from '../types/legalCase'
import type { LegalDocument } from '../types/legalDocument'

interface ReportsAnalyticsProps {
  cases: LegalCase[]
  documents: LegalDocument[]
}

const statusColors: Record<string, string> = {
  'Pending': 'bg-amber-500',
  'Under Review': 'bg-blue-500',
  'For Correction': 'bg-red-500',
  'Completed': 'bg-emerald-500',
}

const officeNames = ['AO', 'Clerk', 'EDMD', 'Lawyer']

export default function ReportsAnalytics({
  cases,
  documents,
}: ReportsAnalyticsProps) {
  const stats = useMemo(() => {
    const pending = cases.filter(
      (item) => item.status === 'Pending',
    ).length

    const underReview = cases.filter(
      (item) => item.status === 'Under Review',
    ).length

    const forCorrection = cases.filter(
      (item) => item.status === 'For Correction',
    ).length

    const completed = cases.filter(
      (item) => item.status === 'Completed',
    ).length

    const statusBreakdown = [
      { label: 'Pending', count: pending },
      { label: 'Under Review', count: underReview },
      { label: 'For Correction', count: forCorrection },
      { label: 'Completed', count: completed },
    ]

    const officeBreakdown = officeNames.map((office) => ({
      label: office,
      count: cases.filter(
        (item) => item.assignedTo === office,
      ).length,
    }))

    const categories = [
      'Memorandum',
      'Legal Opinion',
      'Circular',
      'Case Document',
      'Other',
    ]

    const documentBreakdown = categories.map((category) => ({
      label: category,
      count: documents.filter(
        (item) => item.category === category,
      ).length,
    }))

    return {
      totalCases: cases.length,
      pending,
      underReview,
      forCorrection,
      completed,
      totalDocuments: documents.length,
      statusBreakdown,
      officeBreakdown,
      documentBreakdown,
    }
  }, [cases, documents])

  const getPercentage = (count: number, total: number) => {
    if (total === 0) return 0
    return Math.round((count / total) * 100)
  }

  const recentCases = [...cases]
    .sort(
      (a, b) =>
        new Date(b.dateFiled).getTime() -
        new Date(a.dateFiled).getTime(),
    )
    .slice(0, 5)

  const recentDocuments = [...documents]
    .sort(
      (a, b) =>
        new Date(b.dateUploaded).getTime() -
        new Date(a.dateUploaded).getTime(),
    )
    .slice(0, 5)

  const summaryCards = [
    {
      label: 'Total Cases',
      value: stats.totalCases,
      icon: BriefcaseBusiness,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      label: 'Pending Cases',
      value: stats.pending,
      icon: Clock,
      color: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'Completed Cases',
      value: stats.completed,
      icon: CheckCircle,
      color: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Total Documents',
      value: stats.totalDocuments,
      icon: FileText,
      color: 'bg-violet-100 text-violet-700',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Reports & Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Overview of legal case processing and document records.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {card.label}
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-lg p-3 ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Case Status and Office Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <FolderOpen size={20} className="text-blue-600" />
            <h2 className="font-semibold text-slate-800">
              Case Status Distribution
            </h2>
          </div>

          <div className="space-y-5">
            {stats.statusBreakdown.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {item.label}
                  </span>
                  <span className="text-slate-500">
                    {item.count} ({getPercentage(item.count, stats.totalCases)}%)
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${statusColors[item.label]}`}
                    style={{
                      width: `${getPercentage(item.count, stats.totalCases)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <Building2 size={20} className="text-blue-600" />
            <h2 className="font-semibold text-slate-800">
              Cases by Assigned Office
            </h2>
          </div>

          <div className="space-y-5">
            {stats.officeBreakdown.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {item.label}
                  </span>
                  <span className="text-slate-500">
                    {item.count} cases
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all"
                    style={{
                      width: `${getPercentage(item.count, stats.totalCases)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Document Categories */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <FileText size={20} className="text-blue-600" />
          <h2 className="font-semibold text-slate-800">
            Document Categories
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stats.documentBreakdown.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-slate-200 p-4"
            >
              <p className="text-sm text-slate-500">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-800">
                {item.count}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {getPercentage(item.count, stats.totalDocuments)}% of documents
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Records */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-800">
              Recent Cases
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {recentCases.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No case records available.
              </p>
            ) : (
              recentCases.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.id} · {item.assignedTo}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {item.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-800">
              Recent Documents
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {recentDocuments.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No document records available.
              </p>
            ) : (
              recentDocuments.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.referenceNumber} · {item.category}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs text-slate-400">
                    {item.dateUploaded}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
        <AlertCircle size={20} className="mt-0.5 shrink-0 text-blue-600" />
        <p className="text-sm text-blue-800">
          These reports are calculated from the current prototype records.
          Data is stored in temporary application state and will reset when
          the application is refreshed.
        </p>
      </div>
    </div>
  )
}
