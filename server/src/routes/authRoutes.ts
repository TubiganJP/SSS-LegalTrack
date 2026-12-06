import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { currentSession, getCsrfToken, login, logout } from '../controllers/authController.js'
import {
  requireAuthenticatedUser,
  requireCsrfToken,
  requireTrustedOrigin,
} from '../middleware/authMiddleware.js'

const router = Router()

// The default MemoryStore is suitable for this single-process deployment.
// Use a shared external store before running multiple backend instances.
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  statusCode: 429,
  message: {
    success: false,
    message: 'Too many sign-in attempts. Please try again later.',
  },
})

router.get('/csrf', getCsrfToken)
router.post('/login', requireTrustedOrigin, loginRateLimiter, requireCsrfToken, login)
router.post('/logout', requireTrustedOrigin, requireCsrfToken, logout)
router.get('/session', requireAuthenticatedUser, currentSession)

export default router
