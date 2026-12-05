import type { LegalCase } from '../../types/legalCase'

type RecentCase = Pick<LegalCase, 'id' | 'title' | 'type' | 'assignedTo' | 'status' | 'dateFiled'>

interface RecentCasesProps {
  cases: RecentCase[]
  onViewAll: () => void
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'Completed':
      return 'bg-green-100 text-green-700'
    case 'Under Review':
      return 'bg-blue-100 text-blue-700'
    case 'For Correction':
      return 'bg-orange-100 text-orange-700'
    default:
      return 'bg-yellow-100 text-yellow-700'
  }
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

export default function RecentCases({
  cases,
  onViewAll,
}: RecentCasesProps) {
  const recentCases = [...cases]
    .sort(
      (a, b) =>
        new Date(b.dateFiled).getTime() - new Date(a.dateFiled).getTime(),
    )
    .slice(0, 5)

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
        <div>
          <h2 className="font-semibold text-slate-900">Recent Cases</h2>
          <p className="mt-1 text-sm text-slate-500">
            The latest registered legal cases
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Reference No.</th>
              <th className="px-5 py-4 font-semibold">Subject</th>
              <th className="px-5 py-4 font-semibold">Type</th>
              <th className="px-5 py-4 font-semibold">Assigned To</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Date Filed</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {recentCases.length > 0 ? (
              recentCases.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-blue-900">
                    {item.id}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                    {item.title}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                    {item.type}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {item.assignedTo}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                    {formatDate(item.dateFiled)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-8 text-center text-sm text-slate-500"
                >
                  No cases have been registered yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 px-5 py-4">
        <p className="text-xs text-slate-500">
          Showing {recentCases.length} of {cases.length} cases
        </p>
        <button
          type="button"
          onClick={onViewAll}
          className="text-sm font-medium text-blue-900 hover:underline"
        >
          View all cases
        </button>
      </div>
    </section>
  )
}
