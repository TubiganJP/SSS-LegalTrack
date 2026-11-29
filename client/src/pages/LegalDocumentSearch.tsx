
import { useMemo, useState } from 'react'
import {
  Search,
  FileText,
  Eye,
  X,
  Calendar,
  User,
  Tag,
  Link as LinkIcon,
} from 'lucide-react'
import type {
  LegalDocument,
  DocumentCategory,
} from '../types/legalDocument'

const categories: Array<'All' | DocumentCategory> = [
  'All',
  'Memorandum',
  'Legal Opinion',
  'Circular',
  'Case Document',
  'Other',
]

interface LegalDocumentSearchProps {
  documents: LegalDocument[]
}

export default function LegalDocumentSearch({
  documents,
}: LegalDocumentSearchProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedDocument, setSelectedDocument] =
    useState<LegalDocument | null>(null)

  const filteredDocuments = useMemo(() => {
    const query = searchTerm.toLowerCase().trim()

    return documents.filter((document) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        document.category === selectedCategory

      const searchableText = [
        document.title,
        document.referenceNumber,
        document.description,
        document.uploadedBy,
        document.fileName,
        ...document.keywords,
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        !query || searchableText.includes(query)

      return matchesCategory && matchesSearch
    })
  }, [documents, searchTerm, selectedCategory])

  const getCategoryStyle = (category: DocumentCategory) => {
    const styles: Record<DocumentCategory, string> = {
      Memorandum: 'bg-blue-50 text-blue-700',
      'Legal Opinion': 'bg-purple-50 text-purple-700',
      Circular: 'bg-amber-50 text-amber-700',
      'Case Document': 'bg-emerald-50 text-emerald-700',
      Other: 'bg-gray-100 text-gray-700',
    }

    return styles[category]
  }

  const getReviewStatusStyle = (status: string) => {
    const styles: Record<string, string> = {
      Submitted: 'bg-slate-100 text-slate-700',
      'For Review': 'bg-amber-50 text-amber-700',
      'For Correction': 'bg-red-50 text-red-700',
      Verified: 'bg-emerald-50 text-emerald-700',
    }

    return styles[status] ?? 'bg-slate-100 text-slate-700'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Legal Document Search
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Search and retrieve legal documents from the document repository.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search title, reference number, keywords..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === 'All' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-gray-500">
            Showing{' '}
            <span className="font-semibold text-gray-900">
              {filteredDocuments.length}
            </span>{' '}
            of {documents.length} documents
          </p>

          {(searchTerm || selectedCategory !== 'All') && (
            <button
              onClick={() => {
                setSearchTerm('')
                setSelectedCategory('All')
              }}
              className="font-medium text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Document Repository
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Available reference documents
          </p>
        </div>

        {filteredDocuments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Document</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Reference No.</th>
                  <th className="px-5 py-3 font-semibold">Date Uploaded</th>
                  <th className="px-5 py-3 font-semibold">Review Status</th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredDocuments.map((document) => (
                  <tr
                    key={document.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                          <FileText size={19} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {document.title}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {document.fileName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${getCategoryStyle(
                          document.category,
                        )}`}
                      >
                        {document.category}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {document.referenceNumber}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {new Date(
                        `${document.dateUploaded}T00:00:00`,
                      ).toLocaleDateString('en-PH', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>

                    <td className="px-5 py-4">
                      {(() => {
                        const status = document.reviewStatus || 'Submitted'

                        return (
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${getReviewStatusStyle(status)}`}
                          >
                            {status}
                          </span>
                        )
                      })()}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedDocument(document)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-100"
                      >
                        <Eye size={15} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-16 text-center">
            <Search className="mx-auto text-gray-300" size={36} />
            <h3 className="mt-3 font-semibold text-gray-900">
              No documents found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try another keyword or change the selected category.
            </p>
          </div>
        )}
      </div>

      {selectedDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-gray-200 p-6">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                  <FileText size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Document Details
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    {selectedDocument.id}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedDocument(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close document details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${getCategoryStyle(
                    selectedDocument.category,
                  )}`}
                >
                  {selectedDocument.category}
                </span>
                <h3 className="mt-3 text-xl font-semibold text-gray-900">
                  {selectedDocument.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {selectedDocument.description}
                </p>
              </div>

              <div className="grid gap-4 rounded-lg bg-gray-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Reference Number</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {selectedDocument.referenceNumber}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Date Uploaded</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium text-gray-900">
                    <Calendar size={15} />
                    {selectedDocument.dateUploaded}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Uploaded By</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium text-gray-900">
                    <User size={15} />
                    {selectedDocument.uploadedBy}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">File Information</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">
                    {selectedDocument.fileType} · {selectedDocument.fileSize}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {selectedDocument.fileName}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-medium text-gray-500">
                  Document Review Status
                </p>
                {(() => {
                  const status = selectedDocument.reviewStatus || 'Submitted'

                  return (
                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getReviewStatusStyle(status)}`}
                    >
                      {status}
                    </span>
                  )
                })()}

                {selectedDocument.reviewRemarks && (
                  <div className="mt-3 rounded-lg bg-red-50 p-3">
                    <p className="text-xs font-semibold text-red-700">
                      Review Remarks
                    </p>
                    <p className="mt-1 text-sm text-red-600">
                      {selectedDocument.reviewRemarks}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <Tag size={16} />
                  Keywords
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedDocument.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              {selectedDocument.relatedCaseId && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <LinkIcon size={16} />
                    Related Case
                  </h4>
                  <p className="rounded-lg border border-gray-200 p-3 text-sm font-medium text-blue-700">
                    {selectedDocument.relatedCaseId}
                  </p>
                </div>
              )}

              <div>
                <h4 className="mb-2 text-sm font-semibold text-gray-900">
                  Document Preview
                </h4>
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <p className="text-sm leading-6 text-gray-600">
                    {selectedDocument.content}
                  </p>
                  <p className="mt-3 text-xs italic text-gray-400">
                    Sample text preview only. Actual document viewing will be
                    connected when file storage is implemented.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-gray-200 p-5">
              <button
                onClick={() => setSelectedDocument(null)}
                className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
