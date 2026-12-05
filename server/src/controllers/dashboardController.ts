import type { Request, Response } from 'express'
import { getDashboardSummary } from '../services/dashboardService.js'

export const fetchDashboardSummary = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const summary = await getDashboardSummary()
    res.status(200).json({ success: true, data: summary })
  } catch (error) {
    console.error('Error retrieving dashboard summary:', error)
    res.status(500).json({
      success: false,
      message: 'Unable to retrieve dashboard summary.',
    })
  }
}
