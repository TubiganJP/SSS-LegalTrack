import type { Request, Response } from 'express'
import {
  createEmployeeAccount,
  listEmployeeAccounts,
  UserConflictError,
} from '../services/userService.js'
import type { UserOffice, UserRole } from '../types/auth.js'

const validRoles: UserRole[] = ['Administrator', 'AO', 'Clerk', 'EDMD', 'Lawyer']
const validOffices: UserOffice[] = ['Admin', 'AO', 'Clerk', 'EDMD', 'Lawyer']

const sendError = (res: Response, error: unknown, message: string): void => {
  if (error instanceof UserConflictError) {
    res.status(409).json({ success: false, message: error.message })
    return
  }

  console.error(message)
  res.status(500).json({ success: false, message })
}

export const getUsers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await listEmployeeAccounts()
    res.status(200).json({ success: true, count: users.length, data: users })
  } catch (error) {
    sendError(res, error, 'Unable to retrieve employee accounts.')
  }
}

export const postUser = async (req: Request, res: Response): Promise<void> => {
  const { fullName, username, password, role, office } = req.body ?? {}
  const rawEmail = req.body?.email

  if (
    typeof fullName !== 'string' || !fullName.trim() || fullName.trim().length > 150 ||
    typeof username !== 'string' || !username.trim() || username.trim().length > 100 ||
    typeof password !== 'string' || password.length < 12 || password.length > 128 ||
    !validRoles.includes(role) || !validOffices.includes(office)
  ) {
    res.status(400).json({ success: false, message: 'Invalid or missing account information.' })
    return
  }

  let email: string | null = null
  if (rawEmail !== undefined && rawEmail !== null && rawEmail !== '') {
    if (
      typeof rawEmail !== 'string' || rawEmail.trim().length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail.trim())
    ) {
      res.status(400).json({ success: false, message: 'Invalid email address.' })
      return
    }
    email = rawEmail.trim()
  }

  try {
    const user = await createEmployeeAccount({
      fullName: fullName.trim(),
      username: username.trim(),
      password,
      email,
      role,
      office,
    })

    res.status(201).json({
      success: true,
      message: 'Employee account created successfully.',
      data: user,
    })
  } catch (error) {
    sendError(res, error, 'Unable to create employee account.')
  }
}
