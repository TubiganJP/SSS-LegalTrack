import { Router } from 'express'
import { fetchDashboardSummary } from '../controllers/dashboardController.js'

const router = Router()

router.get('/', fetchDashboardSummary)

export default router
