
import api from './api'
import type {
  LegalCase,
  CaseStatus,
  CaseHistory,
} from '../types/legalCase'
import type {
  LegalDocument,
  DocumentCategory,
  DocumentReviewStatus,
} from '../types/legalDocument'


interface ApiResponse<T> {
  success: boolean
  count: number
  data: T[]
}

export interface DashboardSummary {
  totalCases: number
  casesByStatus: Record<CaseStatus, number>
  totalDocuments: number
  documentsByReviewStatus: Record<DocumentReviewStatus, number>
  recentCases: {
    id: string
    title: string
    type: string
    assignedTo: string
    status: CaseStatus
    dateFiled: string
  }[]
}

interface ApiRequirement {
  id: string
  name: string
  status: 'Received' | 'Missing'
  remarks: string | null
}

interface ApiCaseHistory {
  id: string
  status: CaseStatus
  office: string
  date: string
  remarks: string
}

interface ApiCase {
  id: string
  title: string
  type: string
  assignedTo: string
  status: CaseStatus
  dateFiled: string
  description: string | null
  employerName: string | null
  natureOfViolation: string | null
  remarks: string | null
  routingStage: LegalCase['routingStage'] | null
  requirements: ApiRequirement[]
  history: ApiCaseHistory[]
}

interface ApiDocument {
  id: string
  title: string
  category: DocumentCategory
  referenceNumber: string
  dateUploaded: string
  uploadedBy: string
  description: string
  keywords: string[]
  relatedCaseId: string | null
  fileName: string
  fileType: string
  fileSize: string
  content: string
  reviewStatus: DocumentReviewStatus
  reviewRemarks: string | null
}

function formatDate(value: string): string {
  if (!value) return ''

  const date = new Date(`${value.slice(0, 10)}T00:00:00`)

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      })
}

function mapCase(record: ApiCase): LegalCase {
  const history: CaseHistory[] = record.history.map((entry) => ({
    id: entry.id,
    status: entry.status,
    office: entry.office,
    date: new Date(entry.date).toLocaleString(),
    remarks: entry.remarks,
  }))

  return {
    id: record.id,
    title: record.title,
    type: record.type,
    assignedTo: record.assignedTo,
    status: record.status,
    dateFiled: formatDate(record.dateFiled),
    description: record.description ?? '',
    employerName: record.employerName ?? undefined,
    natureOfViolation: record.natureOfViolation ?? undefined,
    remarks: record.remarks ?? undefined,
    routingStage: record.routingStage ?? undefined,

    // Only requirements marked as Received are checked in the frontend.
requirements: record.requirements
  .filter((requirement) => requirement.status === 'Received')
  .map((requirement) => requirement.name),

    history,
  }
}

function mapDocument(record: ApiDocument): LegalDocument {
  const fileType = record.fileType.includes('/')
    ? record.fileType.split('/').pop()?.toUpperCase() ?? 'FILE'
    : record.fileType

  return {
    id: record.id,
    title: record.title,
    category: record.category,
    referenceNumber: record.referenceNumber,
    dateUploaded: formatDate(record.dateUploaded),
    uploadedBy: record.uploadedBy,
    description: record.description,
    keywords: record.keywords ?? [],
    relatedCaseId: record.relatedCaseId ?? undefined,
    fileName: record.fileName,
    fileType,
    fileSize: record.fileSize,
    content: record.content,
    reviewStatus: record.reviewStatus,
    reviewRemarks: record.reviewRemarks ?? undefined,
  }
}

export async function fetchCases(): Promise<LegalCase[]> {
  const response = await api.get<ApiResponse<ApiCase>>('/cases')

  if (!response.data.success) {
    throw new Error('Unable to retrieve cases.')
  }

  return response.data.data.map(mapCase)
}

export async function fetchDocuments(): Promise<LegalDocument[]> {
  const response = await api.get<ApiResponse<ApiDocument>>('/documents')

  if (!response.data.success) {
    throw new Error('Unable to retrieve documents.')
  }

  return response.data.data.map(mapDocument)
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const response = await api.get<{ success: boolean; data: DashboardSummary }>('/dashboard')

  if (!response.data.success) {
    throw new Error('Unable to retrieve dashboard summary.')
  }

  return response.data.data
}
