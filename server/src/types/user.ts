import type { UserOffice, UserRole } from './auth.js'

export interface EmployeeAccount {
  id: string
  fullName: string
  username: string
  email: string | null
  role: UserRole
  office: UserOffice
  isActive: boolean
  createdAt: string
}

export interface CreateEmployeeAccountInput {
  fullName: string
  username: string
  password: string
  email: string | null
  role: UserRole
  office: UserOffice
}
