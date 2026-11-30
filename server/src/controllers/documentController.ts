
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

export const registerDocument = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      id,
      title,
      category,
      referenceNumber,
      dateUploaded,
      uploadedBy,
      description,
      keywords,
      relatedCaseId,
      fileName,
      fileType,
      fileSize,
      content,
      reviewStatus,
      reviewRemarks,
    } = req.body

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
      typeof uploadedBy !== 'string' || !uploadedBy.trim() ||
      typeof fileName !== 'string' || !fileName.trim() ||
      typeof fileType !== 'string' || !fileType.trim() ||
      typeof fileSize !== 'string' || !fileSize.trim()
    ) {
      res.status(400).json({
        success: false,
        message: 'Missing or invalid required document information.',
      })
      return
    }

    if (!validCategories.includes(category as DocumentCategory)) {
      res.status(400).json({
        success: false,
        message: 'Invalid document category.',
      })
      return
    }

    if (
      reviewStatus !== undefined &&
      (
        typeof reviewStatus !== 'string' ||
        !validReviewStatuses.includes(
          reviewStatus as DocumentReviewStatus,
        )
      )
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid document review status.',
      })
      return
    }

    if (
      keywords !== undefined &&
      (
        !Array.isArray(keywords) ||
        keywords.some(
          (keyword: unknown) => typeof keyword !== 'string',
        )
      )
    ) {
      res.status(400).json({
        success: false,
        message: 'Keywords must be an array of strings.',
      })
      return
    }

    if (
      relatedCaseId !== undefined &&
      relatedCaseId !== null &&
      (
        typeof relatedCaseId !== 'string' ||
        !relatedCaseId.trim()
      )
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid related case ID.',
      })
      return
    }

    if (
      dateUploaded !== undefined &&
      (
        typeof dateUploaded !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateUploaded)
      )
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid document upload date. Use YYYY-MM-DD.',
      })
      return
    }

    const document = await createDocument({
      id,
      title,
      category: category as DocumentCategory,
      referenceNumber,
      dateUploaded,
      uploadedBy,
      description,
      keywords,
      relatedCaseId,
      fileName,
      fileType,
      fileSize,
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
