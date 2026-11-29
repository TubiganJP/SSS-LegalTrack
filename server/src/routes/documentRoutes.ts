
import { Router } from 'express'
import {
  fetchAllDocuments,
  fetchDocumentById,
  registerDocument,
} from '../controllers/documentController.js'

const router = Router()

router.get('/', fetchAllDocuments)
router.get('/:id', fetchDocumentById)
router.post('/', registerDocument)

export default router
