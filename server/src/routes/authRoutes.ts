import { Router } from 'express'
import { currentSession, login, logout } from '../controllers/authController.js'
import { requireAuthenticatedUser } from '../middleware/authMiddleware.js'

const router = Router()

router.post('/login', login)
router.post('/logout', logout)
router.get('/session', requireAuthenticatedUser, currentSession)

export default router
