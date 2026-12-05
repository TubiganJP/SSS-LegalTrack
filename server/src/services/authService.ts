import argon2 from 'argon2'
import pool from '../config/database.js'
import type {
  AuthenticatedUser,
  UserCredentialRecord,
} from '../types/auth.js'

export const findUserByUsername = async (
  username: string,
): Promise<UserCredentialRecord | null> => {
  const result = await pool.query<UserCredentialRecord>(
    `
      SELECT
        id::text AS id,
        full_name AS "fullName",
        username,
        password_hash AS "passwordHash",
        role,
        office,
        is_active AS "isActive"
      FROM users
      WHERE username = $1
      LIMIT 1
    `,
    [username],
  )

  return result.rows[0] ?? null
}

export const verifyPassword = async (
  passwordHash: string,
  password: string,
): Promise<boolean> => {
  try {
    return await argon2.verify(passwordHash, password)
  } catch {
    return false
  }
}

export const hashPassword = async (password: string): Promise<string> =>
  argon2.hash(password, { type: argon2.argon2id })

export const isUserActive = async (userId: string): Promise<boolean> => {
  const result = await pool.query<{ isActive: boolean }>(
    'SELECT is_active AS "isActive" FROM users WHERE id = $1',
    [userId],
  )

  return result.rows[0]?.isActive === true
}

export const getAuthenticatedUser = async (
  userId: string,
): Promise<AuthenticatedUser | null> => {
  const result = await pool.query<AuthenticatedUser>(
    `
      SELECT
        id::text AS id,
        full_name AS "fullName",
        username,
        role,
        office
      FROM users
      WHERE id = $1 AND is_active = TRUE
      LIMIT 1
    `,
    [userId],
  )

  return result.rows[0] ?? null
}

export const authenticateUser = async (
  username: string,
  password: string,
): Promise<AuthenticatedUser | null> => {
  const user = await findUserByUsername(username)

  if (!user || !user.isActive) return null

  const passwordMatches = await verifyPassword(user.passwordHash, password)
  if (!passwordMatches) return null

  const { passwordHash: _passwordHash, isActive: _isActive, ...safeUser } = user
  return safeUser
}
