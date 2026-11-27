
import {
  BriefcaseBusiness,
  Clock,
  CheckCircle2,
  Files,
  Plus,
  Upload,
} from 'lucide-react'

import StatCard from '../components/dashboard/StatCard'
import RecentCases from '../components/dashboard/RecentCases'

const statistics = [
  {
    title: 'Total Cases',
    value: '128',
    description: 'All registered sample cases',
    icon: BriefcaseBusiness,
    iconColor: 'text-blue-700',
    iconBackground: 'bg-blue-50',
  },
  {
    title: 'Pending Cases',
    value: '24',
    description: 'Awaiting further action',
    icon: Clock,
    iconColor: 'text-orange-700',
    iconBackground: 'bg-orange-50',
  },
  {
    title: 'Completed Cases',
    value: '89',
    description: 'Successfully processed',
    icon: CheckCircle2,
    iconColor: 'text-green-700',
    iconBackground: 'bg-green-50',
  },
  {
    title: 'Indexed Documents',
    value: '246',
    description: 'Available in the demo index',
    icon: Files,
    iconColor: 'text-purple-700',
    iconBackground: 'bg-purple-50',
  },
]

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome to SSS LegalTrack. Here's your department overview.
          </p>
        </div>

        <div className="flex gap-3">
          <button className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <Upload size={17} />
            Upload Document
          </button>

          <button className="flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800">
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

      <RecentCases />
    </div>
  )
}
