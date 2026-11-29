
import pool from '../config/database.js'

export type DocumentCategory =
  | 'Memorandum'
  | 'Legal Opinion'
  | 'Circular'
  | 'Case Document'
  | 'Other'

export type DocumentReviewStatus =
  | 'Submitted'
  | 'For Review'
  | 'For Correction'
  | 'Verified'

export interface DocumentRecord {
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

export interface CreateDocumentInput {
  id: string
  title: string
  category: DocumentCategory
  referenceNumber: string
  dateUploaded?: string
  uploadedBy: string
  description?: string
  keywords?: string[]
  relatedCaseId?: string | null
  fileName: string
  fileType: string
  fileSize: string
  content?: string
  reviewStatus?: DocumentReviewStatus
  reviewRemarks?: string | null
}

const documentSelectQuery = `
  SELECT
    document_id AS id,
    title,
    category,
    reference_number AS "referenceNumber",
    TO_CHAR(date_uploaded, 'YYYY-MM-DD') AS "dateUploaded",
    uploaded_by AS "uploadedBy",
    COALESCE(description, '') AS description,
    COALESCE(keywords, ARRAY[]::TEXT[]) AS keywords,
    related_case_id AS "relatedCaseId",
    file_name AS "fileName",
    file_type AS "fileType",
    file_size AS "fileSize",
    COALESCE(extracted_text, '') AS content,
    review_status AS "reviewStatus",
    review_remarks AS "reviewRemarks"
  FROM documents
`

export const getAllDocuments = async (): Promise<DocumentRecord[]> => {
  const result = await pool.query<DocumentRecord>(
    `
      ${documentSelectQuery}
      ORDER BY date_uploaded DESC, created_at DESC
    `,
  )

  return result.rows
}

export const getDocumentById = async (
  documentId: string,
): Promise<DocumentRecord | null> => {
  const result = await pool.query<DocumentRecord>(
    `
      ${documentSelectQuery}
      WHERE document_id = $1
    `,
    [documentId],
  )

  return result.rows[0] ?? null
}

export const createDocument = async (
  input: CreateDocumentInput,
): Promise<DocumentRecord> => {
  await pool.query(
    `
      INSERT INTO documents (
        document_id,
        title,
        category,
        reference_number,
        date_uploaded,
        uploaded_by,
        description,
        keywords,
        related_case_id,
        file_name,
        file_type,
        file_size,
        extracted_text,
        review_status,
        review_remarks
      )
      VALUES (
        $1, $2, $3, $4,
        COALESCE($5::date, CURRENT_DATE),
        $6, $7, $8, $9,
        $10, $11, $12, $13, $14, $15
      )
    `,
    [
      input.id,
      input.title,
      input.category,
      input.referenceNumber,
      input.dateUploaded ?? null,
      input.uploadedBy,
      input.description ?? null,
      input.keywords ?? [],
      input.relatedCaseId ?? null,
      input.fileName,
      input.fileType,
      input.fileSize,
      input.content ?? null,
      input.reviewStatus ?? 'Submitted',
      input.reviewRemarks ?? null,
    ],
  )

  const createdDocument = await getDocumentById(input.id)

  if (!createdDocument) {
    throw new Error('Document was created but could not be retrieved.')
  }

  return createdDocument
}
