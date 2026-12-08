import type { Request, Response, NextFunction } from 'express'

export function requireAdministrator(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.authenticatedUser?.role !== 'Administrator') {
    res.status(403).json({ success: false, message: 'Administrator access required.' })
    return
  }

  next()
}
