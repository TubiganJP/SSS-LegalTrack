
import { Router } from 'express'
import {
  fetchAllDocuments,
  fetchDocumentById,
  registerDocument,
  searchAllDocuments,
  changeDocumentReview,
} from '../controllers/documentController.js'

const router = Router()

// Search documents
router.get('/search', searchAllDocuments)

// Update document review status and remarks
router.put('/:id/review', changeDocumentReview)

// Retrieve documents
router.get('/', fetchAllDocuments)
router.get('/:id', fetchDocumentById)

// Register document
router.post('/', registerDocument)

export default router
