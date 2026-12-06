export type UserRole = 'Administrator' | 'AO' | 'Clerk' | 'EDMD' | 'Lawyer'
export type UserOffice = 'AO' | 'Clerk' | 'EDMD' | 'Lawyer' | 'Admin'

export interface AuthenticatedUser {
  id: string
  fullName: string
  username: string
  role: UserRole
  office: UserOffice
}

export interface UserCredentialRecord extends AuthenticatedUser {
  passwordHash: string
  isActive: boolean
}

declare module 'express-session' {
  interface SessionData {
    userId?: string
    authenticatedAt?: number
    csrfToken?: string
  }
}

declare global {
  namespace Express {
    interface Request {
      authenticatedUser?: AuthenticatedUser
    }
  }
}
