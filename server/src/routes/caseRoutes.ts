import { Router } from 'express'
import { requireAuthenticatedUser } from '../middleware/authMiddleware.js'
import {
  fetchAllCases,
  fetchCaseById,
  registerCase,
  editCase,
  changeCaseStatus,
  editCaseRequirements,
} from '../controllers/caseController.js'

const router = Router()

router.use(requireAuthenticatedUser)

router.get('/', fetchAllCases)
router.get('/:id', fetchCaseById)
router.post('/', registerCase)
router.put('/:id', editCase)
router.put('/:id/status', changeCaseStatus)
router.put('/:id/requirements', editCaseRequirements)

export default router
