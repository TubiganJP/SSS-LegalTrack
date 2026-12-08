import pool from '../config/database.js'
import { hashPassword } from './authService.js'
import type { CreateEmployeeAccountInput, EmployeeAccount } from '../types/user.js'

export class UserConflictError extends Error {
  constructor() {
    super('Username or email already exists.')
    this.name = 'UserConflictError'
  }
}

export const listEmployeeAccounts = async (): Promise<EmployeeAccount[]> => {
  const result = await pool.query<EmployeeAccount>(`
    SELECT
      id::text AS id,
      full_name AS "fullName",
      username,
      email,
      role,
      office,
      is_active AS "isActive",
      created_at::text AS "createdAt"
    FROM users
    ORDER BY created_at DESC, id DESC
  `)

  return result.rows
}

export const createEmployeeAccount = async (
  input: CreateEmployeeAccountInput,
): Promise<EmployeeAccount> => {
  const passwordHash = await hashPassword(input.password)

  try {
    const result = await pool.query<EmployeeAccount>(
      `
        INSERT INTO users (
          full_name,
          username,
          email,
          password_hash,
          role,
          office
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
          id::text AS id,
          full_name AS "fullName",
          username,
          email,
          role,
          office,
          is_active AS "isActive",
          created_at::text AS "createdAt"
      `,
      [
        input.fullName,
        input.username,
        input.email,
        passwordHash,
        input.role,
        input.office,
      ],
    )

    return result.rows[0]
  } catch (error) {
    if (
      typeof error === 'object' && error !== null &&
      'code' in error && error.code === '23505'
    ) {
      throw new UserConflictError()
    }
    throw error
  }
}
