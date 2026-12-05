import session from 'express-session'
import type { RequestHandler } from 'express'
import connectPgSimple from 'connect-pg-simple'
import pool from './database.js'

export const IDLE_TIMEOUT_MS = 30 * 60 * 1000
export const ABSOLUTE_SESSION_LIFETIME_MS = 12 * 60 * 60 * 1000

const SESSION_TABLE = 'user_sessions'

function getCookieSameSite(): 'lax' | 'strict' | 'none' {
  const value = (process.env.SESSION_COOKIE_SAME_SITE ?? 'lax').toLowerCase()
  if (value !== 'lax' && value !== 'strict' && value !== 'none') {
    throw new Error('SESSION_COOKIE_SAME_SITE must be lax, strict, or none.')
  }
  return value
}

export function getSessionCookieName(): string {
  return process.env.SESSION_COOKIE_NAME || 'sss_legaltrack.sid'
}

export function getFrontendOrigin(): string {
  const configuredOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
  if (configuredOrigin === '*') {
    throw new Error('FRONTEND_ORIGIN must be a specific origin, not a wildcard.')
  }

  let parsedOrigin: URL
  try {
    parsedOrigin = new URL(configuredOrigin)
  } catch {
    throw new Error('FRONTEND_ORIGIN must be a valid origin URL.')
  }

  if (parsedOrigin.origin !== configuredOrigin.replace(/\/$/, '')) {
    throw new Error('FRONTEND_ORIGIN must contain only an origin, without a path.')
  }
  return parsedOrigin.origin
}

export function createSessionMiddleware(): RequestHandler {
  const secret = process.env.SESSION_SECRET
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('SESSION_SECRET must be configured with at least 32 bytes.')
  }

  const sameSite = getCookieSameSite()
  const secure = process.env.NODE_ENV === 'production' ||
    process.env.SESSION_COOKIE_SECURE === 'true'

  if (sameSite === 'none' && !secure) {
    throw new Error('SameSite=None requires secure session cookies.')
  }

  const PostgreSqlStore = connectPgSimple(session)
  const store = new PostgreSqlStore({
    pool,
    tableName: SESSION_TABLE,
    createTableIfMissing: false,
    pruneSessionInterval: 15 * 60,
  })

  return session({
    name: getSessionCookieName(),
    secret,
    store,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure,
      sameSite,
      path: '/',
      maxAge: IDLE_TIMEOUT_MS,
    },
  })
}
