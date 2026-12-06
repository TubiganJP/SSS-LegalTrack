import type { Request, Response, NextFunction } from 'express'
import { timingSafeEqual } from 'node:crypto'
import {
  ABSOLUTE_SESSION_LIFETIME_MS,
  getFrontendOrigin,
  getSessionCookieName,
  IDLE_TIMEOUT_MS,
} from '../config/session.js'
import { getAuthenticatedUser } from '../services/authService.js'

function clearSessionCookie(res: Response): void {
  const secure = process.env.NODE_ENV === 'production' ||
    process.env.SESSION_COOKIE_SECURE === 'true'
  const sameSite = (process.env.SESSION_COOKIE_SAME_SITE || 'lax').toLowerCase() as
    'lax' | 'strict' | 'none'

  res.clearCookie(getSessionCookieName(), {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
  })
}

function invalidateSession(req: Request, res: Response, next: NextFunction): void {
  // Regeneration deletes the old server-side session and leaves a fresh
  // anonymous session available to routes such as GET /api/auth/csrf.
  req.session.regenerate((error) => {
    clearSessionCookie(res)
    if (error) {
      console.error('Unable to destroy expired authentication session.')
      next(error)
      return
    }
    next()
  })
}

/** Invalidates expired or inactive-user sessions without guarding legacy routes yet. */
export async function maintainSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.session.userId) {
    next()
    return
  }

  const authenticatedAt = req.session.authenticatedAt
  const now = Date.now()
  if (
    typeof authenticatedAt !== 'number' ||
    now - authenticatedAt >= ABSOLUTE_SESSION_LIFETIME_MS
  ) {
    invalidateSession(req, res, next)
    return
  }

  try {
    const user = await getAuthenticatedUser(req.session.userId)
    if (!user) {
      invalidateSession(req, res, next)
      return
    }

    req.authenticatedUser = user
    req.session.cookie.maxAge = Math.min(
      IDLE_TIMEOUT_MS,
      authenticatedAt + ABSOLUTE_SESSION_LIFETIME_MS - now,
    )
    next()
  } catch (error) {
    console.error('Unable to validate authentication session.')
    next(error)
  }
}

export function requireAuthenticatedUser(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!req.authenticatedUser) {
    res.status(401).json({ success: false, message: 'Authentication required.' })
    return
  }

  next()
}

export function requireCsrfToken(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const expectedToken = req.session?.csrfToken
  const suppliedToken = req.get('X-CSRF-Token')

  if (!expectedToken || !suppliedToken) {
    res.status(403).json({ success: false, message: 'Invalid or missing CSRF token.' })
    return
  }

  const expected = Buffer.from(expectedToken, 'utf8')
  const supplied = Buffer.from(suppliedToken, 'utf8')
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    res.status(403).json({ success: false, message: 'Invalid or missing CSRF token.' })
    return
  }

  next()
}

export function requireTrustedOrigin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const origin = req.get('Origin')

  if (!origin || origin !== getFrontendOrigin()) {
    res.status(403).json({ success: false, message: 'Request origin is not allowed.' })
    return
  }

  next()
}
