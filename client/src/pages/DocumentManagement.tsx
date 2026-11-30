
import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import {
  Upload,
  FileText,
  Search,
  Trash2,
  Eye,
  X,
  CheckCircle,
  File,
} from 'lucide-react'
import type {
  LegalDocument,
  DocumentCategory,
} from '../types/legalDocument'
import type { LegalCase } from '../types/legalCase'
import api from '../services/api'
import { fetchDocuments } from '../services/legalTrackApi'
import DocumentFileActions from '../components/documents/DocumentFileActions'

interface DocumentManagementProps {
  documents: LegalDocument[]
  setDocuments: React.Dispatch<
    React.SetStateAction<LegalDocument[]>
  >
  cases: LegalCase[]
}

const categories: DocumentCategory[] = [
  'Memorandum',
  'Legal Opinion',
  'Circular',
  'Case Document',
  'Other',
]

function getFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function getLocalDate() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getNextDocumentId(documents: LegalDocument[]) {
  const year = new Date().getFullYear()

  const numbers = documents
    .filter((document) =>
      document.id.startsWith(`DOC-${year}-`),
    )
    .map((document) => {
      const number = Number(document.id.split('-')[2])
      return Number.isNaN(number) ? 0 : number
    })

  const nextNumber = Math.max(0, ...numbers) + 1

  return `DOC-${year}-${String(nextNumber).padStart(4, '0')}`
}

export default function DocumentManagement({
  documents,
  setDocuments,
  cases,
}: DocumentManagementProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [selectedDocument, setSelectedDocument] =
    useState<LegalDocument | null>(null)

  const [title, setTitle] = useState('')
  const [referenceNumber, setReferenceNumber] = useState('')
  const [category, setCategory] =
    useState<DocumentCategory>('Memorandum')
  const [description, setDescription] = useState('')
  const [keywords, setKeywords] = useState('')
  const [relatedCaseId, setRelatedCaseId] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const filteredDocuments = documents.filter((document) => {
    const query = searchTerm.toLowerCase().trim()

    return (
      document.title.toLowerCase().includes(query) ||
      document.referenceNumber.toLowerCase().includes(query) ||
      document.fileName.toLowerCase().includes(query)
    )
  })

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedExtensions = [
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'txt',
]
if (file.size > 10 * 1024 * 1024) {
  alert('File size must not exceed 10 MB.')
  event.target.value = ''
  setSelectedFile(null)
  return
}
    const extension = file.name.split('.').pop()?.toLowerCase()

    if (!extension || !allowedExtensions.includes(extension)) {
      alert('Only PDF, DOC, and DOCX files are allowed.')
      event.target.value = ''
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
  }

  const resetForm = () => {
    setSelectedFile(null)
    setTitle('')
    setReferenceNumber('')
    setCategory('Memorandum')
    setDescription('')
    setKeywords('')
    setRelatedCaseId('')
  }
  
const handleUpload = async (
  event: FormEvent<HTMLFormElement>,
) => {
  event.preventDefault()

  if (!selectedFile) {
    alert('Please select a document file.')
    return
  }

  if (!title.trim() || !referenceNumber.trim()) {
    alert('Please complete the required document information.')
    return
  }

  const formData = new FormData()

  formData.append('file', selectedFile)
  formData.append('id', getNextDocumentId(documents))
  formData.append('title', title.trim())
  formData.append('category', category)
  formData.append('referenceNumber', referenceNumber.trim())
  formData.append('dateUploaded', getLocalDate())
  formData.append('uploadedBy', 'Demo User')
  formData.append('description', description.trim())
  formData.append(
    'keywords',
    JSON.stringify(
      keywords
        .split(',')
        .map((keyword) => keyword.trim())
        .filter(Boolean),
    ),
  )

  if (relatedCaseId) {
    formData.append('relatedCaseId', relatedCaseId)
  }

  try {
    setIsUploading(true)

    await api.post('/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    const updatedDocuments = await fetchDocuments()
    setDocuments(updatedDocuments)

    resetForm()
    setShowUploadForm(false)

    alert('Document and file uploaded successfully!')
  } catch (error) {
    console.error('Document upload failed:', error)

    alert(
      'Unable to upload the document. Please check the backend server and try again.',
    )
  } finally {
    setIsUploading(false)
  }
}


  const handleDelete = (documentId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to remove this document record?',
    )

    if (!confirmed) return

    setDocuments((previousDocuments) =>
      previousDocuments.filter(
        (document) => document.id !== documentId,
      ),
    )

    if (selectedDocument?.id === documentId) {
      setSelectedDocument(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Document Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Upload, register, and manage legal department documents.
          </p>
        </div>

        <button
          onClick={() => setShowUploadForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Upload size={17} />
          Upload Document
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <FileText size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">
                Total Documents
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {documents.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">
                Registered Documents
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {documents.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Document List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Document Repository
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Manage registered document records.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search documents..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {filteredDocuments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">
                    Document
                  </th>
                  <th className="px-5 py-3 font-semibold">
                    Category
                  </th>
                  <th className="px-5 py-3 font-semibold">
                    Reference No.
                  </th>
                  <th className="px-5 py-3 font-semibold">
                    Date Uploaded
                  </th>
                  <th className="px-5 py-3 text-right font-semibold">
                    Actions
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
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                          <File size={18} />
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

                    <td className="px-5 py-4 text-gray-600">
                      {document.category}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {document.referenceNumber}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {document.dateUploaded}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            setSelectedDocument(document)
                          }
                          title="View Details"
                          className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-100"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(document.id)}
                          title="Delete Record"
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-16 text-center">
            <FileText
              size={36}
              className="mx-auto text-gray-300"
            />
            <h3 className="mt-3 font-semibold text-gray-900">
              No documents found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try another search or register a new document.
            </p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Register New Document
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Enter the document information and select a file.
                </p>
              </div>

              <button
                onClick={() => {
                  resetForm()
                  setShowUploadForm(false)
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close upload form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-5 p-6">
              {/* File Selection */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Select Document File *
                </label>

                <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center transition hover:border-blue-400 hover:bg-blue-50">
                  <Upload size={28} className="text-blue-600" />

                  <span className="mt-2 text-sm font-medium text-gray-800">
                    {selectedFile
                      ? selectedFile.name
                      : 'Click to select a document'}
                  </span>

                  <span className="mt-1 text-xs text-gray-500">
                    Supported formats: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT (Max 10 MB)
                  </span>

                  {selectedFile && (
                    <span className="mt-1 text-xs text-gray-500">
                      {getFileSize(selectedFile.size)}
                    </span>
                  )}

                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Document Information */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(event) =>
                      setTitle(event.target.value)
                    }
                    placeholder="Enter document title"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Reference Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={referenceNumber}
                    onChange={(event) =>
                      setReferenceNumber(event.target.value)
                    }
                    placeholder="e.g. MEMO-2026-006"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Document Category *
                  </label>
                  <select
                    value={category}
                    onChange={(event) =>
                      setCategory(
                        event.target.value as DocumentCategory,
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Related Case (Optional)
                  </label>
                  <select
                    value={relatedCaseId}
                    onChange={(event) =>
                      setRelatedCaseId(event.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="">No related case</option>
                    {cases.map((legalCase) => (
                      <option
                        key={legalCase.id}
                        value={legalCase.id}
                      >
                        {legalCase.id} - {legalCase.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    rows={3}
                    placeholder="Enter a short document description..."
                    className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Keywords
                  </label>
                  <input
                    type="text"
                    value={keywords}
                    onChange={(event) =>
                      setKeywords(event.target.value)
                    }
                    placeholder="e.g. employer, compliance, legal review"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Separate keywords using commas.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    resetForm()
                    setShowUploadForm(false)
                  }}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

               <button
  type="submit"
  disabled={isUploading}
  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
>
  <Upload size={16} />
  {isUploading ? 'Uploading...' : 'Register Document'}
</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Details Modal */}
      {selectedDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <h2 className="font-bold text-gray-900">
                Document Details
              </h2>
              <button
                onClick={() => setSelectedDocument(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close document details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs text-gray-500">Document Title</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selectedDocument.title}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Document ID</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedDocument.id}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedDocument.category}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Reference Number</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedDocument.referenceNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Date Uploaded</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedDocument.dateUploaded}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Uploaded By</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedDocument.uploadedBy}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">File Size</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedDocument.fileSize}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500">File Name</p>
                <p className="mt-1 text-sm text-gray-900">
                  {selectedDocument.fileName}
                </p>
              </div>
              <div>
  <p className="mb-2 text-xs font-medium text-gray-500">
    Document File
  </p>

  <DocumentFileActions
    documentId={selectedDocument.id}
    fileName={selectedDocument.fileName}
  />
</div>

              <div>
                <p className="text-xs text-gray-500">Description</p>
                <p className="mt-1 text-sm text-gray-700">
                  {selectedDocument.description || 'No description provided.'}
                </p>
              </div>

              {selectedDocument.relatedCaseId && (
                <div>
                  <p className="text-xs text-gray-500">Related Case</p>
                  <p className="mt-1 text-sm font-medium text-blue-700">
                    {selectedDocument.relatedCaseId}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-500">Keywords</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedDocument.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
