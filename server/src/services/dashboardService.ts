import pool from '../config/database.js'
import type { CaseStatus } from './caseService.js'
import type { DocumentReviewStatus } from './documentService.js'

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

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const [caseCounts, documentCounts, recentCases] = await Promise.all([
    pool.query<{ status: CaseStatus; count: string }>(`
      SELECT status, COUNT(*)::text AS count
      FROM cases
      GROUP BY status
    `),
    pool.query<{ status: DocumentReviewStatus; count: string }>(`
      SELECT review_status AS status, COUNT(*)::text AS count
      FROM documents
      GROUP BY review_status
    `),
    pool.query<DashboardSummary['recentCases'][number]>(`
      SELECT
        case_id AS id,
        title,
        type,
        assigned_office AS "assignedTo",
        status,
        TO_CHAR(date_filed, 'YYYY-MM-DD') AS "dateFiled"
      FROM cases
      ORDER BY created_at DESC
      LIMIT 5
    `),
  ])

  const casesByStatus: DashboardSummary['casesByStatus'] = {
    'Under Review': 0,
    Pending: 0,
    Completed: 0,
    'For Correction': 0,
  }
  for (const row of caseCounts.rows) casesByStatus[row.status] = Number(row.count)

  const documentsByReviewStatus: DashboardSummary['documentsByReviewStatus'] = {
    Submitted: 0,
    'For Review': 0,
    'For Correction': 0,
    Verified: 0,
  }
  for (const row of documentCounts.rows) {
    documentsByReviewStatus[row.status] = Number(row.count)
  }

  return {
    totalCases: Object.values(casesByStatus).reduce((total, count) => total + count, 0),
    casesByStatus,
    totalDocuments: Object.values(documentsByReviewStatus).reduce((total, count) => total + count, 0),
    documentsByReviewStatus,
    recentCases: recentCases.rows,
  }
}
