import { Router } from 'express'
import { getUsers, postUser } from '../controllers/userController.js'
import {
  requireCsrfToken,
  requireTrustedOrigin,
  requireAuthenticatedUser,
} from '../middleware/authMiddleware.js'
import { requireAdministrator } from '../middleware/requireAdministrator.js'

const router = Router()

router.use(requireAuthenticatedUser, requireAdministrator)
router.get('/', getUsers)
router.post('/', requireTrustedOrigin, requireCsrfToken, postUser)

export default router
