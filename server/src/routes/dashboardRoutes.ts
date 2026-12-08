import { Router } from 'express'
import { fetchDashboardSummary } from '../controllers/dashboardController.js'
import { requireAuthenticatedUser } from '../middleware/authMiddleware.js'

const router = Router()

router.use(requireAuthenticatedUser)

router.get('/', fetchDashboardSummary)

export default router
