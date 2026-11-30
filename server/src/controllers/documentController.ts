
import type { Request, Response } from 'express'
import {
  getAllDocuments,
  getDocumentById,
  createDocument,
  updateDocumentReview,
  searchDocuments,
  type DocumentCategory,
  type DocumentReviewStatus,
} from '../services/documentService.js'
import { access, unlink } from 'node:fs/promises'
import { relative, resolve, sep } from 'node:path'
const removeUploadedFile = async (
  filePath?: string,
): Promise<void> => {
  if (!filePath) return

  try {
    await unlink(filePath)
  } catch (error) {
    console.error('Unable to remove uploaded file:', error)
  }
}
type RequestWithFile = Request & {
  file?: {
    originalname: string
    mimetype: string
    size: number
    path: string
  }
}
export const fetchAllDocuments = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const documents = await getAllDocuments()

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    })
  } catch (error) {
    console.error('Error retrieving documents:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve documents.',
    })
  }
}

export const fetchDocumentById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const documentId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id

    if (!documentId) {
      res.status(400).json({
        success: false,
        message: 'Invalid document ID.',
      })
      return
    }

    const document = await getDocumentById(documentId)

    if (!document) {
      res.status(404).json({
        success: false,
        message: 'Document not found.',
      })
      return
    }

    res.status(200).json({
      success: true,
      data: document,
    })
  } catch (error) {
    console.error('Error retrieving document:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve document.',
    })
  }
}

export const fetchDocumentFile = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const documentId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id

    if (!documentId) {
      res.status(400).json({
        success: false,
        message: 'Invalid document ID.',
      })
      return
    }

    const document = await getDocumentById(documentId)

    if (!document) {
      res.status(404).json({
        success: false,
        message: 'Document not found.',
      })
      return
    }

    if (!document.storagePath) {
      res.status(404).json({
        success: false,
        message: 'No uploaded file is associated with this document.',
      })
      return
    }

    const uploadsDirectory = resolve(
      process.cwd(),
      'uploads',
      'documents',
    )

    const filePath = resolve(
      process.cwd(),
      document.storagePath,
    )

    // Prevent paths outside the document upload directory.
    if (!filePath.startsWith(uploadsDirectory + sep)) {
      res.status(403).json({
        success: false,
        message: 'Invalid document file path.',
      })
      return
    }

    await access(filePath)

    const shouldDownload = req.query.download === 'true'

    if (shouldDownload) {
      res.download(filePath, document.fileName)
    } else {
      res.sendFile(filePath)
    }
  } catch (error) {
    console.error('Error retrieving document file:', error)

    res.status(404).json({
      success: false,
      message: 'Document file not found or unavailable.',
    })
  }
}


export const registerDocument = async (
  req: RequestWithFile,
  res: Response,
): Promise<void> => {
  const uploadedFile = req.file

  const rejectRequest = async (
    status: number,
    message: string,
  ): Promise<void> => {
    await removeUploadedFile(uploadedFile?.path)

    res.status(status).json({
      success: false,
      message,
    })
  }

  try {
    const {
      id,
      title,
      category,
      referenceNumber,
      dateUploaded,
      uploadedBy,
      description,
      relatedCaseId,
      content,
      reviewStatus,
      reviewRemarks,
    } = req.body

    if (!uploadedFile) {
      await rejectRequest(400, 'Please upload a document file.')
      return
    }

    const validCategories: DocumentCategory[] = [
      'Memorandum',
      'Legal Opinion',
      'Circular',
      'Case Document',
      'Other',
    ]

    const validReviewStatuses: DocumentReviewStatus[] = [
      'Submitted',
      'For Review',
      'For Correction',
      'Verified',
    ]

    if (
      typeof id !== 'string' || !id.trim() ||
      typeof title !== 'string' || !title.trim() ||
      typeof category !== 'string' ||
      typeof referenceNumber !== 'string' || !referenceNumber.trim() ||
      typeof uploadedBy !== 'string' || !uploadedBy.trim()
    ) {
      await rejectRequest(
        400,
        'Missing or invalid required document information.',
      )
      return
    }

    if (!validCategories.includes(category as DocumentCategory)) {
      await rejectRequest(400, 'Invalid document category.')
      return
    }

    if (
      reviewStatus !== undefined &&
      !validReviewStatuses.includes(
        reviewStatus as DocumentReviewStatus,
      )
    ) {
      await rejectRequest(400, 'Invalid document review status.')
      return
    }

    let parsedKeywords: string[] = []

    if (req.body.keywords !== undefined) {
      try {
        parsedKeywords =
          typeof req.body.keywords === 'string'
            ? JSON.parse(req.body.keywords)
            : req.body.keywords
      } catch {
        await rejectRequest(400, 'Invalid keywords format.')
        return
      }

      if (
        !Array.isArray(parsedKeywords) ||
        parsedKeywords.some(
          (keyword: unknown) => typeof keyword !== 'string',
        )
      ) {
        await rejectRequest(
          400,
          'Keywords must be an array of strings.',
        )
        return
      }
    }

    if (
      relatedCaseId !== undefined &&
      relatedCaseId !== null &&
      relatedCaseId !== '' &&
      typeof relatedCaseId !== 'string'
    ) {
      await rejectRequest(400, 'Invalid related case ID.')
      return
    }

    if (
      dateUploaded !== undefined &&
      (
        typeof dateUploaded !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateUploaded)
      )
    ) {
      await rejectRequest(
        400,
        'Invalid document upload date. Use YYYY-MM-DD.',
      )
      return
    }

    const storagePath = relative(
      process.cwd(),
      uploadedFile.path,
    ).replace(/\\/g, '/')

    const document = await createDocument({
      id,
      title,
      category: category as DocumentCategory,
      referenceNumber,
      dateUploaded,
      uploadedBy,
      description,
      keywords: parsedKeywords,
      relatedCaseId: relatedCaseId || null,
      fileName: uploadedFile.originalname,
      fileType: uploadedFile.mimetype,
      fileSize: `${(uploadedFile.size / 1024).toFixed(2)} KB`,
      storagePath,
      content,
      reviewStatus: reviewStatus as DocumentReviewStatus | undefined,
      reviewRemarks,
    })

    res.status(201).json({
      success: true,
      message: 'Document registered successfully.',
      data: document,
    })
  } catch (error) {
    await removeUploadedFile(uploadedFile?.path)

    console.error('Error registering document:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to register document.',
    })
  }
}


export const searchAllDocuments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const searchTerm =
      typeof req.query.q === 'string' ? req.query.q : ''

    const category =
      typeof req.query.category === 'string'
        ? req.query.category
        : undefined

    const reviewStatus =
      typeof req.query.reviewStatus === 'string'
        ? req.query.reviewStatus
        : undefined

    const validCategories: DocumentCategory[] = [
      'Memorandum',
      'Legal Opinion',
      'Circular',
      'Case Document',
      'Other',
    ]

    const validReviewStatuses: DocumentReviewStatus[] = [
      'Submitted',
      'For Review',
      'For Correction',
      'Verified',
    ]

    if (
      category !== undefined &&
      !validCategories.includes(category as DocumentCategory)
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid document category.',
      })
      return
    }

    if (
      reviewStatus !== undefined &&
      !validReviewStatuses.includes(
        reviewStatus as DocumentReviewStatus,
      )
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid document review status.',
      })
      return
    }

    const documents = await searchDocuments(
      searchTerm,
      category as DocumentCategory | undefined,
      reviewStatus as DocumentReviewStatus | undefined,
    )

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    })
  } catch (error) {
    console.error('Error searching documents:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to search documents.',
    })
  }
}

export const changeDocumentReview = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const documentId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id

    const { reviewStatus, reviewRemarks } = req.body

    const validReviewStatuses: DocumentReviewStatus[] = [
      'Submitted',
      'For Review',
      'For Correction',
      'Verified',
    ]

    if (!documentId) {
      res.status(400).json({
        success: false,
        message: 'Invalid document ID.',
      })
      return
    }

    if (
      typeof reviewStatus !== 'string' ||
      !validReviewStatuses.includes(
        reviewStatus as DocumentReviewStatus,
      )
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid document review status.',
      })
      return
    }

    if (
      reviewRemarks !== undefined &&
      reviewRemarks !== null &&
      typeof reviewRemarks !== 'string'
    ) {
      res.status(400).json({
        success: false,
        message: 'Review remarks must be a string or null.',
      })
      return
    }

    const document = await updateDocumentReview(
      documentId,
      reviewStatus as DocumentReviewStatus,
      reviewRemarks ?? null,
    )

    if (!document) {
      res.status(404).json({
        success: false,
        message: 'Document not found.',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Document review updated successfully.',
      data: document,
    })
  } catch (error) {
    console.error('Error updating document review:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update document review.',
    })
  }
}
