
import pool from '../config/database.js'
import type { PoolClient } from 'pg'
import type { AuthenticatedUser } from '../types/auth.js'

export type CaseStatus =
  | 'Under Review'
  | 'Pending'
  | 'Completed'
  | 'For Correction'

export type CaseOffice = 'AO' | 'Clerk' | 'EDMD' | 'Lawyer'

export interface CaseRequirement {
  id: string
  name: string
  status: 'Received' | 'Missing'
  remarks: string | null
}

export interface CaseHistoryRecord {
  id: string
  status: CaseStatus
  office: string
  date: string
  remarks: string
}

export interface CaseRecord {
  id: string
  title: string
  type: string
  assignedTo: string
  assignedUserId: string | null
  status: CaseStatus
  dateFiled: string
  description: string | null
  employerName: string | null
  natureOfViolation: string | null
  remarks: string | null
  routingStage: 'Initial Review' | 'DL Preparation' | 'DL Service' | null
  requirements: CaseRequirement[]
  history: CaseHistoryRecord[]
}

export interface CreateCaseInput {
  title: string
  type: string
  assignedTo: CaseOffice
  assignedUserId?: string | null
  status?: CaseStatus
  dateFiled?: string
  description?: string
  employerName?: string
  natureOfViolation?: string
  remarks?: string
  routingStage?: 'Initial Review' | 'DL Preparation' | 'DL Service'
  requirements?: string[]
}
export interface UpdateCaseInput {
  title?: string
  type?: string
  dateFiled?: string
  description?: string | null
  employerName?: string | null
  natureOfViolation?: string | null
  remarks?: string | null
}

export interface UpdateCaseStatusInput {
  status: CaseStatus
  assignedTo: CaseOffice
  routingStage?: 'Initial Review' | 'DL Preparation' | 'DL Service' | null
  remarks?: string | null
}

export interface UpdateCaseRequirementsInput {
  name: string
  status: 'Received' | 'Missing'
  remarks?: string | null
}

export class CaseAuthorizationError extends Error {
  constructor(message = 'You are not authorized to access this case.') {
    super(message)
    this.name = 'CaseAuthorizationError'
  }
}

export class CaseValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CaseValidationError'
  }
}

export class CaseNotFoundError extends Error {
  constructor() {
    super('Case not found.')
    this.name = 'CaseNotFoundError'
  }
}

const isAdministrator = (user: AuthenticatedUser): boolean =>
  user.role === 'Administrator'

const canAccessOffice = (user: AuthenticatedUser, office: string): boolean =>
  isAdministrator(user) || user.office === office

const assertCaseOfficeAccess = (
  user: AuthenticatedUser,
  office: string,
): void => {
  if (!canAccessOffice(user, office)) throw new CaseNotFoundError()
}

const getCaseOffice = async (
  caseId: string,
  client: PoolClient,
): Promise<string | null> => {
  const result = await client.query<{ assigned_office: string }>(
    'SELECT assigned_office FROM cases WHERE case_id = $1 FOR UPDATE',
    [caseId],
  )
  return result.rows[0]?.assigned_office ?? null
}


const getCaseDetails = async (
  caseId: string,
): Promise<{
  requirements: CaseRequirement[]
  history: CaseHistoryRecord[]
}> => {
  const [requirementsResult, historyResult] = await Promise.all([
    pool.query<CaseRequirement>(
      `
        SELECT
          id::text AS id,
          requirement_name AS name,
          status,
          remarks
        FROM case_requirements
        WHERE case_id = $1
        ORDER BY
          CASE requirement_name
            WHEN 'Application Form' THEN 1
            WHEN 'Supporting Documents' THEN 2
            WHEN 'Employer Records' THEN 3
            WHEN 'Other Attachments' THEN 4
            ELSE 5
          END,
          id ASC
      `,
      [caseId],
    ),

    pool.query<CaseHistoryRecord>(
      `
        SELECT
          id::text AS id,
          status,
          office,
          action_date::text AS date,
          COALESCE(remarks, '') AS remarks
        FROM case_history
        WHERE case_id = $1
        ORDER BY action_date ASC, id ASC
      `,
      [caseId],
    ),
  ])

  return {
    requirements: requirementsResult.rows,
    history: historyResult.rows,
  }
}

export const getAllCases = async (user: AuthenticatedUser): Promise<CaseRecord[]> => {
  const result = await pool.query<Omit<CaseRecord, 'requirements' | 'history'>>(
    `
      SELECT
        case_id AS id,
        title,
        type,
        assigned_office AS "assignedTo",
        assigned_user_id::text AS "assignedUserId",
        status,
        TO_CHAR(date_filed, 'YYYY-MM-DD') AS "dateFiled",
        description,
        employer_name AS "employerName",
        nature_of_violation AS "natureOfViolation",
        remarks,
        routing_stage AS "routingStage"
      FROM cases
      WHERE $1::boolean OR assigned_office = $2
      ORDER BY created_at DESC
    `,
    [isAdministrator(user), user.office],
  )

  return Promise.all(
    result.rows.map(async (legalCase) => {
      const details = await getCaseDetails(legalCase.id)

      return {
        ...legalCase,
        ...details,
      }
    }),
  )
}

export const getCaseById = async (
  caseId: string,
  user: AuthenticatedUser,
): Promise<CaseRecord | null> => {
  const result = await pool.query<Omit<CaseRecord, 'requirements' | 'history'>>(
    `
      SELECT
        case_id AS id,
        title,
        type,
        assigned_office AS "assignedTo",
        assigned_user_id::text AS "assignedUserId",
        status,
        TO_CHAR(date_filed, 'YYYY-MM-DD') AS "dateFiled",
        description,
        employer_name AS "employerName",
        nature_of_violation AS "natureOfViolation",
        remarks,
        routing_stage AS "routingStage"
      FROM cases
      WHERE case_id = $1 AND ($2::boolean OR assigned_office = $3)
    `,
    [caseId, isAdministrator(user), user.office],
  )

  const legalCase = result.rows[0]

  if (!legalCase) {
    return null
  }

  const details = await getCaseDetails(caseId)

  return {
    ...legalCase,
    ...details,
  }
}


export const createCase = async (
  input: CreateCaseInput,
  user: AuthenticatedUser,
): Promise<CaseRecord> => {
  if (!isAdministrator(user) && (user.role !== 'AO' || user.office !== 'AO')) {
    throw new CaseAuthorizationError('Only AO office users and Administrators may create cases.')
  }
  if (!isAdministrator(user) && input.assignedTo !== 'AO') {
    throw new CaseAuthorizationError('AO users may create cases only for the AO office.')
  }

  const client = await pool.connect()

  let generatedCaseId = ''

  try {
    await client.query('BEGIN')

    if (input.assignedUserId) {
      const assignedUser = await client.query(
        `SELECT id FROM users
         WHERE id = $1 AND is_active = TRUE AND office = $2
         FOR UPDATE`,
        [input.assignedUserId, input.assignedTo],
      )
      if (assignedUser.rowCount === 0) {
        throw new CaseValidationError('Assigned user must be active and belong to the selected office.')
      }
    }

    const status = input.status ?? 'Pending'

    // Generate the case ID using the filing year.
    const year = input.dateFiled
      ? input.dateFiled.slice(0, 4)
      : new Date().getFullYear().toString()

    const prefix = `LEG-${year}-`

    // Prevent two simultaneous registrations from generating the same ID.
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtext($1))',
      [prefix],
    )

    const idResult = await client.query<{ next_number: number }>(
      `
        SELECT
          COALESCE(
            MAX(SUBSTRING(case_id FROM 11)::INTEGER),
            0
          ) + 1 AS next_number
        FROM cases
        WHERE case_id LIKE $1
      `,
      [`${prefix}%`],
    )

    const nextNumber = Number(idResult.rows[0].next_number)
    generatedCaseId = `${prefix}${String(nextNumber).padStart(4, '0')}`

    await client.query(
      `
        INSERT INTO cases (
          case_id,
          title,
          type,
          assigned_office,
          assigned_user_id,
          status,
          date_filed,
          description,
          employer_name,
          nature_of_violation,
          remarks,
          routing_stage
        )
        VALUES (
          $1, $2, $3, $4, $5, $6,
          COALESCE($7::date, CURRENT_DATE),
          $8, $9, $10, $11, $12
        )
      `,
      [
        generatedCaseId,
        input.title,
        input.type,
        input.assignedTo,
        input.assignedUserId ?? null,
        status,
        input.dateFiled ?? null,
        input.description ?? null,
        input.employerName ?? null,
        input.natureOfViolation ?? null,
        input.remarks ?? null,
        input.routingStage ?? null,
      ],
    )

    for (const requirement of input.requirements ?? []) {
      await client.query(
        `
          INSERT INTO case_requirements (
            case_id,
            requirement_name,
            status
          )
          VALUES ($1, $2, 'Missing')
          ON CONFLICT (case_id, requirement_name) DO NOTHING
        `,
        [generatedCaseId, requirement],
      )
    }

    await client.query(
      `
        INSERT INTO case_history (
          case_id,
          status,
          office,
          remarks
        )
        VALUES ($1, $2, $3, $4)
      `,
      [
        generatedCaseId,
        status,
        input.assignedTo,
        'Case registered.',
      ],
    )

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }

  const createdCase = await getCaseById(generatedCaseId, user)

  if (!createdCase) {
    throw new Error('Case was created but could not be retrieved.')
  }

  return createdCase
}


export const updateCase = async (
  caseId: string,
  input: UpdateCaseInput,
  user: AuthenticatedUser,
): Promise<CaseRecord | null> => {
  const fields: {
    key: keyof UpdateCaseInput
    column: string
  }[] = [
    { key: 'title', column: 'title' },
    { key: 'type', column: 'type' },
    { key: 'dateFiled', column: 'date_filed' },
    { key: 'description', column: 'description' },
    { key: 'employerName', column: 'employer_name' },
    { key: 'natureOfViolation', column: 'nature_of_violation' },
    { key: 'remarks', column: 'remarks' },
  ]

  const updates: string[] = []
  const values: unknown[] = []

  for (const field of fields) {
    const value = input[field.key]

    if (value !== undefined) {
      values.push(value)
      updates.push(`${field.column} = $${values.length}`)
    }
  }

  if (updates.length === 0) {
    return getCaseById(caseId, user)
  }

  values.push(caseId)

  const client = await pool.connect()
  let result
  try {
    await client.query('BEGIN')
    const office = await getCaseOffice(caseId, client)
    if (!office) {
      await client.query('ROLLBACK')
      return null
    }
    assertCaseOfficeAccess(user, office)
    const resultUpdate = await client.query(
    `
      UPDATE cases
      SET
        ${updates.join(', ')},
        updated_at = CURRENT_TIMESTAMP
      WHERE case_id = $${values.length} AND ($${values.length + 1}::boolean OR assigned_office = $${values.length + 2})
      RETURNING case_id
    `,
    [...values, isAdministrator(user), user.office],
  )
    result = resultUpdate
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }

  if (result.rowCount === 0) {
    return null
  }

  return getCaseById(caseId, user)
}

export const updateCaseStatus = async (
  caseId: string,
  input: UpdateCaseStatusInput,
  user: AuthenticatedUser,
): Promise<CaseRecord | null> => {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const currentResult = await client.query<{ assigned_office: CaseOffice; status: CaseStatus; routing_stage: CaseRecord['routingStage'] }>(
      'SELECT assigned_office, status, routing_stage FROM cases WHERE case_id = $1 FOR UPDATE',
      [caseId],
    )
    const current = currentResult.rows[0]
    if (!current) {
      await client.query('ROLLBACK')
      return null
    }
    assertCaseOfficeAccess(user, current.assigned_office)

    let expectedOperationalStage: CaseRecord['routingStage'] | undefined
    if (!isAdministrator(user)) {
      if (current.status === 'Completed') throw new CaseAuthorizationError('Completed cases cannot be routed.')
      const stage = current.routing_stage ?? 'Initial Review'
      let expectedOffice: CaseOffice | null = null
      let expectedStage = stage

      if (input.status === 'Pending') {
        if (current.assigned_office === 'AO') {
          expectedOffice = 'Clerk'
          expectedStage = 'Initial Review'
        } else if (current.assigned_office === 'Clerk') {
          expectedOffice = 'EDMD'
        } else if (current.assigned_office === 'EDMD' && current.routing_stage !== 'DL Service') {
          expectedOffice = 'Lawyer'
          expectedStage = 'DL Preparation'
        } else if (current.assigned_office === 'Lawyer') {
          expectedOffice = 'EDMD'
          expectedStage = 'DL Service'
        }
      } else if (input.status === 'For Correction') {
        if (current.assigned_office === 'Clerk') expectedOffice = 'AO'
        else if (current.assigned_office === 'EDMD') expectedOffice = current.routing_stage === 'DL Service' ? 'Lawyer' : 'Clerk'
        else if (current.assigned_office === 'Lawyer') expectedOffice = 'EDMD'
      } else if (
        input.status === 'Completed' &&
        current.assigned_office === 'EDMD' &&
        current.routing_stage === 'DL Service'
      ) {
        expectedOffice = 'EDMD'
        expectedStage = 'DL Service'
      }

      expectedOperationalStage = expectedStage

      if (
        !expectedOffice || input.assignedTo !== expectedOffice ||
        (input.routingStage === undefined ? expectedStage : input.routingStage) !== expectedStage
      ) {
        throw new CaseAuthorizationError('This case transition is not allowed.')
      }
    }

    const effectiveRoutingStage = isAdministrator(user)
      ? input.routingStage === undefined
        ? current.routing_stage
        : input.routingStage
      : input.routingStage === undefined
        ? (expectedOperationalStage ?? current.routing_stage ?? 'Initial Review')
        : input.routingStage

    const result = await client.query(
      `
        UPDATE cases
        SET
          status = $1,
          assigned_office = $2::varchar,
          routing_stage = $3,
          assigned_user_id = CASE WHEN assigned_office <> $2::varchar THEN NULL ELSE assigned_user_id END,
          remarks = $4,
          updated_at = CURRENT_TIMESTAMP
        WHERE case_id = $5 AND ($6::boolean OR assigned_office = $7)
        RETURNING case_id
      `,
      [
        input.status,
        input.assignedTo,
        effectiveRoutingStage,
        input.remarks ?? null,
        caseId,
        isAdministrator(user),
        user.office,
      ],
    )

    if (result.rowCount === 0) {
      await client.query('ROLLBACK')
      return null
    }

    await client.query(
      `
        INSERT INTO case_history (
          case_id,
          status,
          office,
          remarks
        )
        VALUES ($1, $2, $3, $4)
      `,
      [
        caseId,
        input.status,
        input.assignedTo,
        input.remarks ?? 'Case status and routing updated.',
      ],
    )

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }

  return getCaseById(caseId, user)
}

export const updateCaseRequirements = async (
  caseId: string,
  requirements: UpdateCaseRequirementsInput[],
  user: AuthenticatedUser,
): Promise<CaseRecord | null> => {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const caseResult = await client.query(
      'SELECT assigned_office FROM cases WHERE case_id = $1 FOR UPDATE',
      [caseId],
    )

    if (caseResult.rowCount === 0) {
      await client.query('ROLLBACK')
      return null
    }
    assertCaseOfficeAccess(user, caseResult.rows[0].assigned_office)

    for (const requirement of requirements) {
      await client.query(
        `
          INSERT INTO case_requirements (
            case_id,
            requirement_name,
            status,
            remarks
          )
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (case_id, requirement_name)
          DO UPDATE SET
            status = EXCLUDED.status,
            remarks = EXCLUDED.remarks,
            updated_at = CURRENT_TIMESTAMP
        `,
        [
          caseId,
          requirement.name,
          requirement.status,
          requirement.remarks ?? null,
        ],
      )
    }

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }

  return getCaseById(caseId, user)
}
