
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Search,
  Plus,
  Eye,
  X,
  BriefcaseBusiness,
  Clock3,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react'
import type {
  CaseStatus,
  LegalCase,
} from '../types/legalCase'
import type {
  LegalDocument,
  DocumentReviewStatus,
} from '../types/legalDocument'
import api from '../services/api'
import {
  fetchCases,
  fetchDocuments,
} from '../services/legalTrackApi'






const statusStyles: Record<CaseStatus, string> = {
  'Under Review': 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'For Correction': 'bg-red-50 text-red-700 ring-red-600/20',
}

const filters = [
  'All Cases',
  'Pending',
  'Under Review',
  'For Correction',
  'Completed',
] as const

type CaseFilter = (typeof filters)[number]

const officeOptions = [
  { value: 'AO', label: 'Administrative Officer (AO)' },
  { value: 'Clerk', label: 'Clerk' },
  { value: 'EDMD', label: 'EDMD' },
  { value: 'Lawyer', label: 'Lawyer' },
]

const requirementOptions = [
  'Application Form',
  'Supporting Documents',
  'Employer Records',
  'Other Attachments',
]

interface CaseManagementProps {
  cases: LegalCase[]
  setCases: React.Dispatch<React.SetStateAction<LegalCase[]>>
  documents: LegalDocument[]
  setDocuments: React.Dispatch<React.SetStateAction<LegalDocument[]>>
}

export default function CaseManagement({
  cases,
  setCases,
  documents,
  setDocuments,
}: CaseManagementProps) {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] =
    useState<CaseFilter>('All Cases')
  const [selectedCase, setSelectedCase] =
    useState<LegalCase | null>(null)
  const [showRegistration, setShowRegistration] = useState(false)

  const [newCase, setNewCase] = useState({
    title: '',
    type: 'Compliance',
    employerName: '',
    natureOfViolation: '',
    assignedTo: 'AO',
    dateFiled: new Date().toISOString().slice(0, 10),
    requirements: [] as string[],
    remarks: '',
  })

  const [nextStatus, setNextStatus] =
    useState<CaseStatus>('Pending')
  const [nextOffice, setNextOffice] = useState('AO')
  const [processingRemarks, setProcessingRemarks] = useState('')
  const [savingRequirements, setSavingRequirements] = useState(false)

  const handleRegisterCase = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    try {
      const payload = {
        title: newCase.title.trim(),
        type: newCase.type,
        assignedTo: newCase.assignedTo,
        dateFiled: newCase.dateFiled,
        description: newCase.natureOfViolation.trim(),
        employerName: newCase.employerName.trim(),
        natureOfViolation: newCase.natureOfViolation.trim(),
        requirements: newCase.requirements,
        remarks: newCase.remarks.trim(),
      }

      // Save the case in PostgreSQL through the backend API.
      await api.post('/cases', payload)

      // Reload the list so the UI uses the database-generated case ID.
      const updatedCases = await fetchCases()
      setCases(updatedCases)

      setNewCase({
        title: '',
        type: 'Compliance',
        employerName: '',
        natureOfViolation: '',
        assignedTo: 'AO',
        dateFiled: new Date().toISOString().slice(0, 10),
        requirements: [],
        remarks: '',
      })

      setActiveFilter('All Cases')
      setSearch('')
      setShowRegistration(false)
      alert('Case successfully registered!')
    } catch (error) {
      console.error('Case registration failed:', error)
      alert(
        'Unable to register case. Please check the backend server and try again.',
      )
    }
  }


  const handleStatusUpdate = async () => {
    if (!selectedCase) return

    const remarks =
      processingRemarks.trim() || 'Case status updated.'

    try {
      await api.put(`/cases/${selectedCase.id}/status`, {
        status: nextStatus,
        assignedTo: nextOffice,
        routingStage: selectedCase.routingStage ?? null,
        remarks,
      })

      // Reload cases and their processing history from PostgreSQL.
      const updatedCases = await fetchCases()
      setCases(updatedCases)

      const refreshedCase = updatedCases.find(
        (item) => item.id === selectedCase.id,
      )

      if (refreshedCase) {
        setSelectedCase(refreshedCase)
        setNextStatus(refreshedCase.status)
        setNextOffice(refreshedCase.assignedTo)
      }

      setProcessingRemarks('')

      alert('Case status successfully updated!')
    } catch (error) {
      console.error('Case status update failed:', error)

      alert(
        'Unable to update case status. Please check the backend server and try again.',
      )
    }
  }
  const handleRequirementsUpdate = async () => {
  if (!selectedCase || savingRequirements) return

  try {
    setSavingRequirements(true)

    const requirements = requirementOptions.map((name) => ({
      name,
      status: selectedCase.requirements?.includes(name)
        ? 'Received'
        : 'Missing',
    }))

    await api.put(`/cases/${selectedCase.id}/requirements`, {
      requirements,
    })

    // Reload the latest requirements from PostgreSQL.
    const updatedCases = await fetchCases()
    setCases(updatedCases)

    const refreshedCase = updatedCases.find(
      (item) => item.id === selectedCase.id,
    )

    if (refreshedCase) {
      setSelectedCase(refreshedCase)
    }

    alert('Requirements successfully updated!')
  } catch (error) {
    console.error('Requirements update failed:', error)

    alert(
      'Unable to update requirements. Please check the backend server and try again.',
    )
  } finally {
    setSavingRequirements(false)
  }
}


  const handleDocumentReviewUpdate = async (
  documentId: string,
  reviewStatus: DocumentReviewStatus,
) => {
  try {
    await api.put(`/documents/${documentId}/review`, {
      reviewStatus,
    })

    const updatedDocuments = await fetchDocuments()
    setDocuments(updatedDocuments)

    alert('Document review status successfully updated!')
  } catch (error) {
    console.error('Document review update failed:', error)

    alert(
      'Unable to update document review status. Please check the backend server and try again.',
    )
  }
}

  const openCaseDetails = (legalCase: LegalCase) => {
    setSelectedCase(legalCase)
    setNextStatus(legalCase.status)
    setNextOffice(legalCase.assignedTo)
    setProcessingRemarks('')
  }

  const filteredCases = useMemo(() => {
    return cases.filter((legalCase) => {
      const matchesSearch = [
        legalCase.id,
        legalCase.title,
        legalCase.type,
        legalCase.assignedTo,
        legalCase.employerName || '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFilter =
        activeFilter === 'All Cases' ||
        legalCase.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [cases, search, activeFilter])

  const pendingCount = cases.filter(
    (item) => item.status === 'Pending',
  ).length

  const reviewCount = cases.filter(
    (item) => item.status === 'Under Review',
  ).length

  const completedCount = cases.filter(
    (item) => item.status === 'Completed',
  ).length

  const correctionCount = cases.filter(
    (item) => item.status === 'For Correction',
  ).length

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Case Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage, monitor, and track legal cases and applications.
          </p>
        </div>

        <button
          onClick={() => setShowRegistration(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
        >
          <Plus size={18} />
          Register New Case
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Cases"
          value={cases.length}
          icon={<BriefcaseBusiness size={20} />}
          color="blue"
        />
        <SummaryCard
          title="Pending"
          value={pendingCount}
          icon={<Clock3 size={20} />}
          color="amber"
        />
        <SummaryCard
          title="Under Review"
          value={reviewCount}
          icon={<FileText size={20} />}
          color="indigo"
        />
        <SummaryCard
          title="Completed"
          value={completedCount}
          icon={<CheckCircle2 size={20} />}
          color="emerald"
        />
      </div>

      {/* Cases Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-semibold text-slate-900">
                Registered Cases
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and monitor registered legal cases.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search case ID, title, or type..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Status Filters */}
          <div className="mt-5 flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  activeFilter === filter
                    ? 'bg-blue-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Case Information</th>
                <th className="px-6 py-4">Case Type</th>
                <th className="px-6 py-4">Assigned To</th>
                <th className="px-6 py-4">Date Filed</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredCases.map((legalCase) => (
                <tr
                  key={legalCase.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-800">
                      {legalCase.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {legalCase.id}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {legalCase.type}
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {legalCase.assignedTo}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-600">
                    {legalCase.dateFiled}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[legalCase.status]}`}
                    >
                      {legalCase.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openCaseDetails(legalCase)}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-blue-800 transition hover:bg-blue-50"
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCases.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center"
                  >
                    <AlertCircle
                      size={28}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 text-sm font-medium text-slate-600">
                      No cases found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try another search term or status filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-slate-200 px-6 py-4 text-xs text-slate-500 sm:flex-row">
          <p>
            Showing {filteredCases.length} of {cases.length} cases
          </p>
          <p>
            {correctionCount} case(s) require correction
          </p>
        </div>
      </section>

      {/* Case Details Modal */}
      {selectedCase && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          onClick={() => setSelectedCase(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                  Case Details
                </p>
                <h2
                  id="case-details-title"
                  className="mt-1 text-xl font-bold text-slate-900"
                >
                  {selectedCase.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedCase.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedCase(null)}
                aria-label="Close case details"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Case Information */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem
                  label="Case Type"
                  value={selectedCase.type}
                />
                <DetailItem
                  label="Assigned Office"
                  value={selectedCase.assignedTo}
                />
                <DetailItem
                  label="Date Filed"
                  value={selectedCase.dateFiled}
                />

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Current Status
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[selectedCase.status]}`}
                  >
                    {selectedCase.status}
                  </span>
                </div>
              </div>

              {selectedCase.employerName && (
                <DetailItem
                  label="Employer Name"
                  value={selectedCase.employerName}
                />
              )}

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Nature of Violation / Description
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {selectedCase.natureOfViolation ||
                    selectedCase.description}
                </p>
              </div>

              {selectedCase.requirements && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Submitted Requirements
                  </p>

                  {selectedCase.requirements.length > 0 ? (
                    <ul className="mt-2 space-y-2">
                      {selectedCase.requirements.map(
                        (requirement) => (
                          <li
                            key={requirement}
                            className="flex items-center gap-2 text-sm text-slate-700"
                          >
                            <CheckCircle2
                              size={16}
                              className="text-emerald-600"
                            />
                            {requirement}
                          </li>
                        ),
                      )}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">
                      No requirements marked as received.
                    </p>
                  )}
                </div>
              )}

              {/* Related Documents */}
              <div className="border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Related Documents
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Documents associated with this legal case.
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {documents.filter(
                      (document) =>
                        document.relatedCaseId === selectedCase.id,
                    ).length}{' '}
                    Documents
                  </span>
                </div>

                {(() => {
                  const relatedDocuments = documents.filter(
                    (document) =>
                      document.relatedCaseId === selectedCase.id,
                  )

                  const reviewStyles: Record<DocumentReviewStatus, string> = {
                    Submitted: 'bg-slate-100 text-slate-700',
                    'For Review': 'bg-amber-50 text-amber-700',
                    'For Correction': 'bg-red-50 text-red-700',
                    Verified: 'bg-emerald-50 text-emerald-700',
                  }

                  return relatedDocuments.length > 0 ? (
                    <div className="mt-4 space-y-3">
                      {relatedDocuments.map((document) => {
                        const status =
                          document.reviewStatus || 'Submitted'

                        return (
                          <div
                            key={document.id}
                            className="rounded-xl border border-slate-200 p-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 items-start gap-3">
                                <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
                                  <FileText size={20} />
                                </div>

                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-slate-800">
                                    {document.title}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-500">
                                    {document.fileName}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-400">
                                    {document.referenceNumber}
                                  </p>
                                </div>
                              </div>

                              <span
                                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${reviewStyles[status]}`}
                              >
                                {status}
                              </span>
                            </div>

                            <div className="mt-4">
                              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                                Document Review Status
                              </label>
                              <select
                                value={status}
                                onChange={(event) =>
                                  handleDocumentReviewUpdate(
                                    document.id,
                                    event.target.value as DocumentReviewStatus,
                                  )
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                              >
                                <option value="Submitted">Submitted</option>
                                <option value="For Review">For Review</option>
                                <option value="For Correction">For Correction</option>
                                <option value="Verified">Verified</option>
                              </select>
                            </div>

                            {document.reviewRemarks && (
                              <div className="mt-3 rounded-lg bg-red-50 p-3">
                                <p className="text-xs font-semibold text-red-700">
                                  Review Remarks
                                </p>
                                <p className="mt-1 text-sm text-red-600">
                                  {document.reviewRemarks}
                                </p>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-lg border border-dashed border-slate-300 p-6 text-center">
                      <FileText
                        size={28}
                        className="mx-auto text-slate-300"
                      />
                      <p className="mt-2 text-sm font-medium text-slate-600">
                        No related documents found
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Documents registered through Document Management
                        can be associated with this case.
                      </p>
                    </div>
                  )
                })()}
              </div>
              {/* Requirements Checklist */}
<div className="border-t border-slate-100 pt-5">
  <h3 className="text-sm font-semibold text-slate-800">
    Requirements Checklist
  </h3>

  <p className="mt-1 text-xs text-slate-500">
    Mark requirements as received or missing, then save your changes.
  </p>

  <div className="mt-3 space-y-2">
    {requirementOptions.map((requirement) => {
      const received =
        selectedCase.requirements?.includes(requirement) || false

      return (
        <label
          key={requirement}
          className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 transition hover:bg-slate-50"
        >
          <span className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={received}
              disabled={savingRequirements}
              onChange={(event) => {
                const updatedRequirements = event.target.checked
                  ? [
                      ...(selectedCase.requirements ?? []),
                      requirement,
                    ]
                  : (selectedCase.requirements ?? []).filter(
                      (item) => item !== requirement,
                    )

                setSelectedCase({
                  ...selectedCase,
                  requirements: updatedRequirements,
                })
              }}
              className="h-4 w-4 rounded border-slate-300 text-blue-900 focus:ring-blue-500"
            />

            {requirement}
          </span>

          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              received
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {received ? 'Received' : 'Missing'}
          </span>
        </label>
      )
    })}
  </div>

  <button
    type="button"
    onClick={handleRequirementsUpdate}
    disabled={savingRequirements}
    className="mt-4 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
  >
    {savingRequirements ? 'Saving Requirements...' : 'Save Requirements'}
  </button>
</div>
              {selectedCase.remarks && (
                <DetailItem
                  label="Latest Remarks"
                  value={selectedCase.remarks}
                />
              )}

              {/* Update Case Processing */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                <h3 className="text-sm font-semibold text-slate-800">
                  Update Case Processing
                </h3>

                <p className="mb-4 mt-1 text-xs text-slate-500">
                  Update the current status and assigned office.
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      Case Status
                    </label>
                    <select
                      value={nextStatus}
                      onChange={(event) =>
                        setNextStatus(
                          event.target.value as CaseStatus,
                        )
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Under Review">
                        Under Review
                      </option>
                      <option value="For Correction">
                        For Correction
                      </option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      Assigned Office
                    </label>
                    <select
                      value={nextOffice}
                      onChange={(event) =>
                        setNextOffice(event.target.value)
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                    >
                      {officeOptions.map((office) => (
                        <option
                          key={office.value}
                          value={office.value}
                        >
                          {office.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Processing Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={processingRemarks}
                    onChange={(event) =>
                      setProcessingRemarks(event.target.value)
                    }
                    placeholder="Enter remarks about this status update..."
                    className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  className="mt-4 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Save Status Update
                </button>
              </div>

              {/* Processing History */}
              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-sm font-semibold text-slate-800">
                  Processing History
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Record of case processing activities and status changes.
                </p>

                <div className="mt-5 space-y-5">
                  {selectedCase.history &&
                  selectedCase.history.length > 0 ? (
                    [...selectedCase.history]
                      .reverse()
                      .map((entry, index) => (
                        <div
                          key={entry.id}
                          className="relative flex gap-3"
                        >
                          <div className="flex flex-col items-center">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-800">
                              <Clock3 size={16} />
                            </div>

                            {index !==
                              selectedCase.history!.length - 1 && (
                              <div className="mt-1 min-h-8 w-px flex-1 bg-slate-200" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1 pb-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-slate-800">
                                {entry.office}
                              </p>

                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[entry.status]}`}
                              >
                                {entry.status}
                              </span>
                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                              {entry.date}
                            </p>

                            <p className="mt-2 text-sm leading-5 text-slate-600">
                              {entry.remarks}
                            </p>
                          </div>
                        </div>
                      ))
                  ) : (
                    <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                      No processing history is available for this sample case.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-200 p-5">
              <button
                onClick={() => setSelectedCase(null)}
                className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Registration Modal */}
      {showRegistration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Register New Case
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the application and case information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowRegistration(false)}
                aria-label="Close registration form"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRegisterCase}>
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
                {/* Case Information */}
                <div>
                  <h3 className="mb-4 text-sm font-semibold text-slate-800">
                    Case Information
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Case Title *
                      </label>
                      <input
                        required
                        value={newCase.title}
                        onChange={(event) =>
                          setNewCase({
                            ...newCase,
                            title: event.target.value,
                          })
                        }
                        placeholder="Enter case title"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Case Type *
                        </label>
                        <select
                          value={newCase.type}
                          onChange={(event) =>
                            setNewCase({
                              ...newCase,
                              type: event.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        >
                          <option>Compliance</option>
                          <option>Application</option>
                          <option>Legal Opinion</option>
                          <option>Documentation</option>
                          <option>Records</option>
                          <option>Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Date Received *
                        </label>
                        <input
                          required
                          type="date"
                          value={newCase.dateFiled}
                          onChange={(event) =>
                            setNewCase({
                              ...newCase,
                              dateFiled: event.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Employer Name *
                      </label>
                      <input
                        required
                        value={newCase.employerName}
                        onChange={(event) =>
                          setNewCase({
                            ...newCase,
                            employerName: event.target.value,
                          })
                        }
                        placeholder="Enter employer or organization name"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Nature of Violation / Case Description *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={newCase.natureOfViolation}
                        onChange={(event) =>
                          setNewCase({
                            ...newCase,
                            natureOfViolation: event.target.value,
                          })
                        }
                        placeholder="Describe the nature of the case or reported violation..."
                        className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Assignment */}
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="mb-4 text-sm font-semibold text-slate-800">
                    Assignment
                  </h3>

                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Initial Assigned Office *
                  </label>
                  <select
                    value={newCase.assignedTo}
                    onChange={(event) =>
                      setNewCase({
                        ...newCase,
                        assignedTo: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    {officeOptions.map((office) => (
                      <option
                        key={office.value}
                        value={office.value}
                      >
                        {office.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Requirements */}
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Requirements Checklist
                  </h3>
                  <p className="mb-3 mt-1 text-xs text-slate-500">
                    Select the documents received with this application.
                    These are demonstration checklist items.
                  </p>

                  <div className="space-y-3">
                    {requirementOptions.map((requirement) => (
                      <label
                        key={requirement}
                        className="flex cursor-pointer items-center gap-3 text-sm text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={newCase.requirements.includes(
                            requirement,
                          )}
                          onChange={(event) => {
                            const updatedRequirements =
                              event.target.checked
                                ? [
                                    ...newCase.requirements,
                                    requirement,
                                  ]
                                : newCase.requirements.filter(
                                    (item) => item !== requirement,
                                  )

                            setNewCase({
                              ...newCase,
                              requirements: updatedRequirements,
                            })
                          }}
                          className="h-4 w-4 rounded border-slate-300 accent-blue-900"
                        />
                        {requirement}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Registration Remarks */}
                <div className="border-t border-slate-100 pt-5">
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={newCase.remarks}
                    onChange={(event) =>
                      setNewCase({
                        ...newCase,
                        remarks: event.target.value,
                      })
                    }
                    placeholder="Additional notes or remarks..."
                    className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 p-5">
                <button
                  type="button"
                  onClick={() => setShowRegistration(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <Plus size={17} />
                  Register Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryCard({
  title,
  value,
  icon,
  color,
}: {
  title: string
  value: number
  icon: React.ReactNode
  color: 'blue' | 'amber' | 'indigo' | 'emerald'
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    indigo: 'bg-indigo-50 text-indigo-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>
        <div className={`rounded-lg p-2.5 ${colors[color]}`}>
          {icon}
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  )
}

function DetailItem({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  )
}
