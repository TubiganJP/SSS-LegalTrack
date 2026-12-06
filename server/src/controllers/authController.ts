import type { Request, Response } from 'express'
import { randomBytes } from 'node:crypto'
import { authenticateUser } from '../services/authService.js'
import { ABSOLUTE_SESSION_LIFETIME_MS, IDLE_TIMEOUT_MS } from '../config/session.js'

function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => error ? reject(error) : resolve())
  })
}

function saveSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.save((error) => error ? reject(error) : resolve())
  })
}

function newCsrfToken(): string {
  return randomBytes(32).toString('base64url')
}

function issueCsrfToken(req: Request, res: Response): void {
  req.session.csrfToken = newCsrfToken()
  req.session.save((error) => {
    if (error) {
      console.error('Unable to save CSRF session token.')
      res.status(500).json({ success: false, message: 'Unable to start a secure session.' })
      return
    }

    res.status(200).json({ success: true, data: { csrfToken: req.session.csrfToken } })
  })
}

export const getCsrfToken = (req: Request, res: Response): void => {
  res.setHeader('Cache-Control', 'no-store')
  issueCsrfToken(req, res)
}

export const login = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body ?? {}

  if (
    typeof username !== 'string' || !username.trim() ||
    typeof password !== 'string' || !password
  ) {
    res.status(400).json({ success: false, message: 'Username and password are required.' })
    return
  }

  try {
    const user = await authenticateUser(username.trim(), password)
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid username or password.' })
      return
    }

    await regenerateSession(req)
    req.session.userId = user.id
    req.session.authenticatedAt = Date.now()
    const csrfToken = newCsrfToken()
    req.session.csrfToken = csrfToken
    req.session.cookie.maxAge = Math.min(IDLE_TIMEOUT_MS, ABSOLUTE_SESSION_LIFETIME_MS)
    await saveSession(req)

    res.status(200).json({ success: true, data: { user, csrfToken } })
  } catch (error) {
    console.error('Authentication request failed.')
    res.status(500).json({ success: false, message: 'Unable to complete sign-in.' })
  }
}

export const logout = (req: Request, res: Response): void => {
  req.session.destroy((error) => {
    const secure = process.env.NODE_ENV === 'production' ||
      process.env.SESSION_COOKIE_SECURE === 'true'
    const sameSite = (process.env.SESSION_COOKIE_SAME_SITE || 'lax').toLowerCase() as
      'lax' | 'strict' | 'none'

    res.clearCookie(process.env.SESSION_COOKIE_NAME || 'sss_legaltrack.sid', {
      httpOnly: true,
      secure,
      sameSite,
      path: '/',
    })

    if (error) {
      console.error('Unable to end authentication session.')
      res.status(500).json({ success: false, message: 'Unable to end session.' })
      return
    }

    res.status(200).json({ success: true, message: 'Signed out.' })
  })
}

export const currentSession = (req: Request, res: Response): void => {
  if (!req.authenticatedUser) {
    res.status(401).json({ success: false, message: 'Authentication required.' })
    return
  }

  res.status(200).json({ success: true, data: { user: req.authenticatedUser } })
}
