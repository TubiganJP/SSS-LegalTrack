
import { Router } from 'express'
import { requireAuthenticatedUser } from '../middleware/authMiddleware.js'
import multer from 'multer'
import { randomUUID } from 'node:crypto'
import path from 'node:path'

import {
  fetchAllDocuments,
  fetchDocumentById,
  registerDocument,
  searchAllDocuments,
  changeDocumentReview,
  fetchDocumentFile,
} from '../controllers/documentController.js'

const router = Router()

router.use(requireAuthenticatedUser)

const uploadDirectory = path.join(
  process.cwd(),
  'uploads',
  'documents',
)

const allowedExtensions = [
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.txt',
]

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory)
  },

  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase()
    callback(null, `${randomUUID()}${extension}`)
  },
})

const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase()

    if (allowedExtensions.includes(extension)) {
      callback(null, true)
    } else {
      callback(
        new Error(
          'Unsupported file format. Please upload PDF, Word, Excel, PowerPoint, or TXT files.',
        ),
      )
    }
  },
})

router.get('/search', searchAllDocuments)
router.put('/:id/review', changeDocumentReview)
router.get('/', fetchAllDocuments)
router.get('/:id', fetchDocumentById)
router.get('/:id/file', fetchDocumentFile)

// Multer processes the file before registerDocument.
router.post('/', upload.single('file'), registerDocument)

export default router
