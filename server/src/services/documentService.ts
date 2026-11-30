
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
  storagePath: string | null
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
  storagePath?: string | null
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
    storage_path AS "storagePath",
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
        storage_path,
        extracted_text,
        review_status,
        review_remarks
      )
      VALUES (
        $1, $2, $3, $4,
        COALESCE($5::date, CURRENT_DATE),
        $6, $7, $8, $9,
        $10, $11, $12, $13,
        $14, $15, $16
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
      input.storagePath ?? null,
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

export const updateDocumentReview = async (
  documentId: string,
  reviewStatus: DocumentReviewStatus,
  reviewRemarks: string | null,
): Promise<DocumentRecord | null> => {
  const result = await pool.query(
    `
      UPDATE documents
      SET
        review_status = $2,
        review_remarks = $3,
        updated_at = CURRENT_TIMESTAMP
      WHERE document_id = $1
      RETURNING document_id
    `,
    [documentId, reviewStatus, reviewRemarks],
  )

  if (result.rowCount === 0) {
    return null
  }

  return getDocumentById(documentId)
}

export const searchDocuments = async (
  searchTerm: string,
  category?: DocumentCategory,
  reviewStatus?: DocumentReviewStatus,
): Promise<DocumentRecord[]> => {
  const result = await pool.query<DocumentRecord>(
    `
      ${documentSelectQuery}
      WHERE
        (
          $1 = ''
          OR title ILIKE '%' || $1 || '%'
          OR reference_number ILIKE '%' || $1 || '%'
          OR COALESCE(description, '') ILIKE '%' || $1 || '%'
          OR array_to_string(keywords, ' ') ILIKE '%' || $1 || '%'
          OR COALESCE(extracted_text, '') ILIKE '%' || $1 || '%'
        )
        AND ($2::text IS NULL OR category = $2)
        AND ($3::text IS NULL OR review_status = $3)
      ORDER BY date_uploaded DESC, created_at DESC
    `,
    [searchTerm.trim(), category ?? null, reviewStatus ?? null],
  )

  return result.rows
}
