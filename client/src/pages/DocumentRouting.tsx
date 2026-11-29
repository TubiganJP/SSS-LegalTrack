
import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileText,
  RotateCcw,
  Send,
  Workflow,
  AlertCircle,
  Building2,
} from 'lucide-react'
import type { LegalCase } from '../types/legalCase'
import type {
  LegalDocument,
  DocumentReviewStatus,
} from '../types/legalDocument'

interface DocumentRoutingProps {
  cases: LegalCase[]
  setCases: React.Dispatch<React.SetStateAction<LegalCase[]>>
  documents: LegalDocument[]
  setDocuments: React.Dispatch<React.SetStateAction<LegalDocument[]>>
}

const offices = ['AO', 'Clerk', 'EDMD', 'Lawyer']

const officeLabels: Record<string, string> = {
  AO: 'Administrative Officer',
  Clerk: 'Clerk',
  EDMD: 'EDMD',
  Lawyer: 'Lawyer',
}

const statusColors: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700',
  'Under Review': 'bg-blue-50 text-blue-700',
  'For Correction': 'bg-red-50 text-red-700',
  Completed: 'bg-emerald-50 text-emerald-700',
}

export default function DocumentRouting({
  cases,
  setCases,
  documents,
  setDocuments,
}: DocumentRoutingProps) {
  const [selectedId, setSelectedId] = useState(
    cases[0]?.id || '',
  )
  const [remarks, setRemarks] = useState('')
  const [documentRemarksDrafts, setDocumentRemarksDrafts] =
    useState<Record<string, string>>({})

  const selectedCase =
    cases.find((item) => item.id === selectedId) || cases[0]

  const activeCases = cases.filter(
    (item) => item.status !== 'Completed',
  )

  const officeCounts = offices.map((office) => ({
    office,
    count: activeCases.filter(
      (item) => item.assignedTo === office,
    ).length,
  }))

  const getNextOffice = (legalCase: LegalCase) => {
    switch (legalCase.assignedTo) {
      case 'AO':
        return 'Clerk'
      case 'Clerk':
        return 'EDMD'
      case 'EDMD':
        return legalCase.routingStage === 'DL Service'
          ? 'EDMD'
          : 'Lawyer'
      case 'Lawyer':
        return 'EDMD'
      default:
        return legalCase.assignedTo
    }
  }

  const getPreviousOffice = (legalCase: LegalCase) => {
    switch (legalCase.assignedTo) {
      case 'Clerk':
        return 'AO'
      case 'EDMD':
        return legalCase.routingStage === 'DL Service'
          ? 'Lawyer'
          : 'Clerk'
      case 'Lawyer':
        return 'EDMD'
      default:
        return null
    }
  }

  const handleDocumentStatusUpdate = (
    documentId: string,
    reviewStatus: DocumentReviewStatus,
  ) => {
    setDocuments((previousDocuments) =>
      previousDocuments.map((document) =>
        document.id === documentId
          ? { ...document, reviewStatus }
          : document,
      ),
    )
  }

  const handleDocumentRemarksSave = (documentId: string) => {
    const remarksToSave = documentRemarksDrafts[documentId] ?? ''

    setDocuments((previousDocuments) =>
      previousDocuments.map((document) =>
        document.id === documentId
          ? { ...document, reviewRemarks: remarksToSave.trim() }
          : document,
      ),
    )
  }

  const handleRoutingAction = (
    action: 'forward' | 'return' | 'complete',
  ) => {
    if (!selectedCase) return

    let nextOffice = selectedCase.assignedTo
    let nextStatus: LegalCase['status'] = 'Under Review'
    let nextStage = selectedCase.routingStage || 'Initial Review'
    let actionRemarks = remarks.trim()

    if (action === 'forward') {
      nextOffice = getNextOffice(selectedCase)

      if (selectedCase.assignedTo === 'AO') {
        nextStage = 'Initial Review'
      } else if (
        selectedCase.assignedTo === 'EDMD' &&
        selectedCase.routingStage !== 'DL Service'
      ) {
        nextStage = 'DL Preparation'
      } else if (selectedCase.assignedTo === 'Lawyer') {
        nextStage = 'DL Service'
      }

      nextStatus = 'Pending'

      if (!actionRemarks) {
        actionRemarks = `Case forwarded to ${officeLabels[nextOffice]}.`
      }
    }

    if (action === 'return') {
      const previousOffice = getPreviousOffice(selectedCase)

      if (!previousOffice) return

      nextOffice = previousOffice
      nextStatus = 'For Correction'

      if (!actionRemarks) {
        actionRemarks = `Case returned to ${officeLabels[nextOffice]} for correction.`
      }
    }

    if (action === 'complete') {
      if (
        selectedCase.assignedTo !== 'EDMD' ||
        selectedCase.routingStage !== 'DL Service'
      ) {
        return
      }

      nextStatus = 'Completed'
      nextStage = 'DL Service'

      if (!actionRemarks) {
        actionRemarks = 'DL service and subsequent processing completed.'
      }
    }

    const historyEntry = {
      id: crypto.randomUUID(),
      status: nextStatus,
      office: nextOffice,
      date: new Date().toLocaleString(),
      remarks: actionRemarks,
    }

    setCases((previousCases) =>
      previousCases.map((item) =>
        item.id === selectedCase.id
          ? {
              ...item,
              assignedTo: nextOffice,
              status: nextStatus,
              routingStage: nextStage,
              remarks: actionRemarks,
              history: [
                ...(item.history || []),
                historyEntry,
              ],
            }
          : item,
      ),
    )

    setRemarks('')
  }

  if (!selectedCase) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <FileText className="mx-auto mb-3 text-slate-400" size={36} />
        <h2 className="font-semibold text-slate-800">
          No cases available
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Register a case in Case Management to begin document routing.
        </p>
      </div>
    )
  }

  const isFinalStage =
    selectedCase.assignedTo === 'EDMD' &&
    selectedCase.routingStage === 'DL Service'

  const canReturn =
    selectedCase.status !== 'Completed' &&
    getPreviousOffice(selectedCase) !== null

  const relatedDocuments = documents.filter(
    (document) => document.relatedCaseId === selectedCase.id,
  )

  const documentsNeedingCorrection = relatedDocuments.filter(
    (document) => document.reviewStatus === 'For Correction',
  )

  const reviewStatusStyles: Record<DocumentReviewStatus, string> = {
    Submitted: 'bg-slate-100 text-slate-700',
    'For Review': 'bg-amber-50 text-amber-700',
    'For Correction': 'bg-red-50 text-red-700',
    Verified: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <div className="space-y-7">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-900">
            <Workflow size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Document Routing
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track case movement, office assignments, and processing decisions.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {officeCounts.map(({ office, count }) => (
          <div
            key={office}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {officeLabels[office]}
              </p>
              <Building2 size={19} className="text-blue-700" />
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {count}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Active assigned cases
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-1">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-900">
              Routing Queue
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Select a case to view its routing details.
            </p>
          </div>

          <div className="max-h-[650px] divide-y divide-slate-100 overflow-y-auto">
            {cases.map((legalCase) => (
              <button
                key={legalCase.id}
                onClick={() => {
                  setSelectedId(legalCase.id)
                  setRemarks('')
                }}
                className={`w-full p-4 text-left transition hover:bg-slate-50 ${
                  selectedCase.id === legalCase.id
                    ? 'border-l-4 border-blue-900 bg-blue-50/60'
                    : 'border-l-4 border-transparent'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-blue-800">
                      {legalCase.id}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {legalCase.title}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                      statusColors[legalCase.status]
                    }`}
                  >
                    {legalCase.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Assigned: {legalCase.assignedTo}
                  </span>
                  <span>{legalCase.dateFiled}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-6 xl:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-blue-800">
                  {selectedCase.id}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedCase.title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedCase.type} · Filed {selectedCase.dateFiled}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  statusColors[selectedCase.status]
                }`}
              >
                {selectedCase.status}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Employer</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {selectedCase.employerName || 'Not specified'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Current Office</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {officeLabels[selectedCase.assignedTo] || selectedCase.assignedTo}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Workflow Stage</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {selectedCase.routingStage || 'Initial Review'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Processing History</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {selectedCase.history?.length || 0} recorded activities
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="mb-4 text-sm font-semibold text-slate-800">
                Routing Workflow
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                {offices.map((office, index) => {
                  const isCurrent =
                    selectedCase.assignedTo === office

                  return (
                    <div
                      key={office}
                      className="flex items-center gap-2"
                    >
                      <div
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                          isCurrent
                            ? 'border-blue-900 bg-blue-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-500'
                        }`}
                      >
                        {office}
                      </div>
                      {index < offices.length - 1 && (
                        <ArrowRight
                          size={15}
                          className="text-slate-300"
                        />
                      )}
                    </div>
                  )
                })}
              </div>

              <p className="mt-3 text-xs text-slate-500">
                {isFinalStage
                  ? 'Final EDMD stage: DL service and subsequent processing.'
                  : `Currently assigned to ${officeLabels[selectedCase.assignedTo] || selectedCase.assignedTo}.`}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Related Documents
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Review documents registered for this case.
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {relatedDocuments.length} document(s)
              </span>
            </div>

            {documentsNeedingCorrection.length > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-red-700"
                />
                <div>
                  <p className="text-sm font-semibold text-red-800">
                    {documentsNeedingCorrection.length} document(s) need correction
                  </p>
                  <p className="mt-1 text-xs text-red-700">
                    Review the correction remarks below. You may still forward the case,
                    but this warning will remain until the document statuses are updated.
                  </p>
                </div>
              </div>
            )}

            {relatedDocuments.length === 0 ? (
              <div className="mt-4 rounded-lg border border-dashed border-slate-300 p-6 text-center">
                <FileText
                  size={28}
                  className="mx-auto text-slate-300"
                />
                <p className="mt-2 text-sm font-medium text-slate-600">
                  No related documents found
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Register a document in Document Management and associate it with this case.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {relatedDocuments.map((document) => {
                  const status = document.reviewStatus || 'Submitted'

                  return (
                    <div
                      key={document.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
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
                              {document.referenceNumber} · {document.category}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${reviewStatusStyles[status]}`}
                        >
                          {status}
                        </span>
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor={`review-status-${document.id}`}
                          className="mb-1.5 block text-xs font-medium text-slate-600"
                        >
                          Update Review Status
                        </label>
                        <select
                          id={`review-status-${document.id}`}
                          value={status}
                          onChange={(event) =>
                            handleDocumentStatusUpdate(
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

                      <div className="mt-3">
                        <label
                          htmlFor={`review-remarks-${document.id}`}
                          className="mb-1.5 block text-xs font-medium text-slate-600"
                        >
                          Correction / Review Remarks
                        </label>
                        <textarea
                          id={`review-remarks-${document.id}`}
                          rows={2}
                          value={
                            documentRemarksDrafts[document.id] ??
                            document.reviewRemarks ??
                            ''
                          }
                          onChange={(event) =>
                            setDocumentRemarksDrafts((previous) => ({
                              ...previous,
                              [document.id]: event.target.value,
                            }))
                          }
                          placeholder="Enter review remarks or correction instructions..."
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              handleDocumentRemarksSave(document.id)
                            }
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Save Remarks
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Send size={19} className="text-blue-800" />
              <h3 className="font-semibold text-slate-900">
                Processing Actions
              </h3>
            </div>

            {selectedCase.status === 'Completed' ? (
              <div className="mt-5 rounded-lg bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 size={20} />
                  <p className="text-sm font-semibold">
                    This case has completed the routing process.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <label className="mt-5 block text-sm font-medium text-slate-700">
                  Processing Remarks
                </label>
                <textarea
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  rows={3}
                  placeholder="Enter remarks, instructions, or reason for returning this case..."
                  className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                />

                <div className="mt-4 flex flex-wrap gap-3">
                  {isFinalStage ? (
                    <button
                      onClick={() => handleRoutingAction('complete')}
                      className="flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle2 size={17} />
                      Complete DL Service
                    </button>
                  ) : (
                    <button
                      onClick={() => handleRoutingAction('forward')}
                      className="flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      <Send size={17} />
                      {selectedCase.assignedTo === 'Lawyer'
                        ? 'Approve and Forward to EDMD'
                        : 'Approve and Forward'}
                    </button>
                  )}

                  {canReturn && (
                    <button
                      onClick={() => handleRoutingAction('return')}
                      className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      <RotateCcw size={17} />
                      Return for Correction
                    </button>
                  )}
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Actions update the shared case record and append an entry to its processing history.
                </p>
              </>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <Clock3 size={19} className="text-blue-800" />
              <h3 className="font-semibold text-slate-900">
                Processing History
              </h3>
            </div>

            {!selectedCase.history?.length ? (
              <p className="text-sm text-slate-500">
                No processing history has been recorded.
              </p>
            ) : (
              <div className="space-y-5">
                {[...selectedCase.history]
                  .reverse()
                  .map((entry, index) => (
                    <div
                      key={entry.id}
                      className="relative flex gap-3"
                    >
                      <div className="flex flex-col items-center">
                        <div className="rounded-full bg-blue-100 p-2 text-blue-800">
                          {entry.status === 'Completed' ? (
                            <CheckCircle2 size={16} />
                          ) : entry.status === 'For Correction' ? (
                            <AlertCircle size={16} />
                          ) : (
                            <FileText size={16} />
                          )}
                        </div>
                        {index !== selectedCase.history!.length - 1 && (
                          <div className="mt-1 h-full w-px bg-slate-200" />
                        )}
                      </div>

                      <div className="flex-1 pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-800">
                            {entry.office}
                          </p>
                          <span className="text-xs text-slate-400">
                            {entry.date}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {entry.status}
                        </p>
                        <p className="mt-2 text-sm text-slate-600">
                          {entry.remarks}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
