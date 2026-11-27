
import { Search, SlidersHorizontal } from 'lucide-react'

const cases = [
  {
    reference: 'LEG-2026-0001',
    subject: 'Employer Compliance Review',
    type: 'Compliance',
    assigned: 'EDMD',
    status: 'Under Review',
    date: 'Nov 27, 2026',
  },
  {
    reference: 'LEG-2026-0002',
    subject: 'Legal Opinion Request',
    type: 'Legal Opinion',
    assigned: 'Lawyer',
    status: 'Pending',
    date: 'Nov 26, 2026',
  },
  {
    reference: 'LEG-2026-0003',
    subject: 'Document Verification',
    type: 'Documentation',
    assigned: 'Clerk',
    status: 'For Correction',
    date: 'Nov 25, 2026',
  },
  {
    reference: 'LEG-2026-0004',
    subject: 'Employer Application Review',
    type: 'Application',
    assigned: 'AO',
    status: 'Completed',
    date: 'Nov 24, 2026',
  },
]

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

export default function RecentCases() {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
        <div>
          <h2 className="font-semibold text-slate-900">
            Recent Cases
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Overview of recently registered legal cases
          </p>
        </div>

        <div className="flex gap-2">
          <button className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <SlidersHorizontal size={16} />
            Filter
          </button>

          <button className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <Search size={16} />
            Search
          </button>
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
              <th className="px-5 py-4 font-semibold">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {cases.map((item) => (
              <tr key={item.reference} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-5 py-4 font-medium text-blue-900">
                  {item.reference}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                  {item.subject}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                  {item.type}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                  {item.assigned}
                </td>
                <td className="whitespace-nowrap px-5 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(item.status)}`}>
                    {item.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                  {item.date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 px-5 py-4">
        <p className="text-xs text-slate-500">
          Showing 4 sample records
        </p>
        <button className="text-sm font-medium text-blue-900 hover:underline">
          View all cases
        </button>
      </div>
    </section>
  )
}
