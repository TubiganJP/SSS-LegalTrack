
import type { Request, Response } from 'express'
import {
  getAllCases,
  getCaseById,
  createCase,
  updateCase,
  updateCaseStatus,
  updateCaseRequirements,
  CaseAuthorizationError,
  CaseValidationError,
  CaseNotFoundError,
} from '../services/caseService.js'

const sendCaseError = (res: Response, error: unknown, fallback: string): void => {
  if (error instanceof CaseNotFoundError) {
    res.status(404).json({ success: false, message: 'Case not found.' })
    return
  }
  if (error instanceof CaseAuthorizationError) {
    res.status(403).json({ success: false, message: error.message })
    return
  }
  if (error instanceof CaseValidationError) {
    res.status(400).json({ success: false, message: error.message })
    return
  }
  console.error(fallback, error)
  res.status(500).json({ success: false, message: fallback })
}

export const fetchAllCases = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!req.authenticatedUser) {
      res.status(401).json({ success: false, message: 'Authentication required.' })
      return
    }
    const cases = await getAllCases(req.authenticatedUser)

    res.status(200).json({
      success: true,
      count: cases.length,
      data: cases,
    })
  } catch (error) {
    sendCaseError(res, error, 'Unable to retrieve cases.')
  }
}

export const fetchCaseById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const caseId = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id

if (!caseId) {
  res.status(400).json({
    success: false,
    message: 'Invalid case ID.',
  })
  return
}

if (!req.authenticatedUser) {
  res.status(401).json({ success: false, message: 'Authentication required.' })
  return
}

const legalCase = await getCaseById(caseId, req.authenticatedUser)

    if (!legalCase) {
      res.status(404).json({
        success: false,
        message: 'Case not found.',
      })
      return
    }

    res.status(200).json({
      success: true,
      data: legalCase,
    })
  } catch (error) {
    sendCaseError(res, error, 'Unable to retrieve case.')
  }
}


export const registerCase = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      title,
      type,
      assignedTo,
      status,
      dateFiled,
      description,
      employerName,
      natureOfViolation,
      remarks,
      routingStage,
      requirements,
    } = req.body

    if (
      !title?.trim() ||
      !type?.trim() ||
      !assignedTo ||
      !dateFiled ||
      !Array.isArray(requirements)
    ) {
      res.status(400).json({
        success: false,
        message: 'Missing required case information.',
      })
      return
    }

    const validOffices = ['AO', 'Clerk', 'EDMD', 'Lawyer']

    const validRequirements = [
      'Application Form',
      'Supporting Documents',
      'Employer Records',
      'Other Attachments',
    ]

    if (!validOffices.includes(assignedTo)) {
      res.status(400).json({
        success: false,
        message: 'Invalid assigned office.',
      })
      return
    }

    if (!req.authenticatedUser) {
      res.status(401).json({ success: false, message: 'Authentication required.' })
      return
    }

    const assignedUserId = req.body.assignedUserId
    if (
      assignedUserId !== undefined && assignedUserId !== null &&
      (!(typeof assignedUserId === 'string' || (typeof assignedUserId === 'number' && Number.isSafeInteger(assignedUserId))) ||
        (typeof assignedUserId === 'string' && !/^\d+$/.test(assignedUserId)))
    ) {
      res.status(400).json({ success: false, message: 'Invalid assigned user.' })
      return
    }

    if (
      requirements.some(
        (requirement: unknown) =>
          typeof requirement !== 'string' ||
          !validRequirements.includes(requirement),
      )
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid case requirements.',
      })
      return
    }

    const legalCase = await createCase({
      title: title.trim(),
      type: type.trim(),
      assignedTo,
      assignedUserId: assignedUserId == null ? null : String(assignedUserId),
      status,
      dateFiled,
      description,
      employerName,
      natureOfViolation,
      remarks,
      routingStage,
      requirements,
    }, req.authenticatedUser)

    res.status(201).json({
      success: true,
      message: 'Case registered successfully.',
      data: legalCase,
    })
  } catch (error) {
    sendCaseError(res, error, 'Unable to register case.')
  }
}


export const editCase = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const caseId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id

    if (!caseId) {
      res.status(400).json({
        success: false,
        message: 'Invalid case ID.',
      })
      return
    }

    const {
      title,
      type,
      dateFiled,
      description,
      employerName,
      natureOfViolation,
      remarks,
    } = req.body

    if (
      title === undefined &&
      type === undefined &&
      dateFiled === undefined &&
      description === undefined &&
      employerName === undefined &&
      natureOfViolation === undefined &&
      remarks === undefined
    ) {
      res.status(400).json({
        success: false,
        message: 'No case information provided for update.',
      })
      return
    }

    if (!req.authenticatedUser) {
      res.status(401).json({ success: false, message: 'Authentication required.' })
      return
    }
    const legalCase = await updateCase(caseId, {
      title,
      type,
      dateFiled,
      description,
      employerName,
      natureOfViolation,
      remarks,
    }, req.authenticatedUser)

    if (!legalCase) {
      res.status(404).json({
        success: false,
        message: 'Case not found.',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Case updated successfully.',
      data: legalCase,
    })
  } catch (error) {
    sendCaseError(res, error, 'Unable to update case.')
  }
}

export const changeCaseStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const caseId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id

    if (!caseId) {
      res.status(400).json({
        success: false,
        message: 'Invalid case ID.',
      })
      return
    }

    const { status, assignedTo, routingStage, remarks } = req.body

    const validStatuses = [
      'Under Review',
      'Pending',
      'Completed',
      'For Correction',
    ]

    const validOffices = ['AO', 'Clerk', 'EDMD', 'Lawyer']

    const validRoutingStages = [
      'Initial Review',
      'DL Preparation',
      'DL Service',
    ]

    if (!validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid case status.',
      })
      return
    }

    if (!validOffices.includes(assignedTo)) {
      res.status(400).json({
        success: false,
        message: 'Invalid assigned office.',
      })
      return
    }

    if (
      routingStage !== undefined &&
      routingStage !== null &&
      !validRoutingStages.includes(routingStage)
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid routing stage.',
      })
      return
    }

    if (!req.authenticatedUser) {
      res.status(401).json({ success: false, message: 'Authentication required.' })
      return
    }
    const legalCase = await updateCaseStatus(caseId, {
      status,
      assignedTo,
      routingStage,
      remarks,
    }, req.authenticatedUser)

    if (!legalCase) {
      res.status(404).json({
        success: false,
        message: 'Case not found.',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Case status and routing updated successfully.',
      data: legalCase,
    })
  } catch (error) {
    sendCaseError(res, error, 'Unable to update case status.')
  }
}

export const editCaseRequirements = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const caseId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id

    if (!caseId) {
      res.status(400).json({
        success: false,
        message: 'Invalid case ID.',
      })
      return
    }

    const { requirements } = req.body

    const validRequirements = [
      'Application Form',
      'Supporting Documents',
      'Employer Records',
      'Other Attachments',
    ]

    if (!Array.isArray(requirements)) {
      res.status(400).json({
        success: false,
        message: 'Requirements must be an array.',
      })
      return
    }

    const validStatuses = ['Received', 'Missing']

    const invalidRequirement = requirements.some(
      (requirement: any) =>
        !requirement ||
        typeof requirement.name !== 'string' ||
        !validRequirements.includes(requirement.name) ||
        !validStatuses.includes(requirement.status) ||
        (
          requirement.remarks !== undefined &&
          requirement.remarks !== null &&
          typeof requirement.remarks !== 'string'
        ),
    )

    if (invalidRequirement) {
      res.status(400).json({
        success: false,
        message: 'Invalid requirement information.',
      })
      return
    }

    const requirementNames = requirements.map(
      (requirement: { name: string }) => requirement.name,
    )

    if (new Set(requirementNames).size !== requirementNames.length) {
      res.status(400).json({
        success: false,
        message: 'Duplicate requirement names are not allowed.',
      })
      return
    }

    if (!req.authenticatedUser) {
      res.status(401).json({ success: false, message: 'Authentication required.' })
      return
    }
    const legalCase = await updateCaseRequirements(
      caseId,
      requirements,
      req.authenticatedUser,
    )

    if (!legalCase) {
      res.status(404).json({
        success: false,
        message: 'Case not found.',
      })
      return
    }

    res.status(200).json({
      success: true,
      message: 'Case requirements updated successfully.',
      data: legalCase,
    })
  } catch (error) {
    sendCaseError(res, error, 'Unable to update case requirements.')
  }
}

