
import pool from '../config/database.js'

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

export const getAllCases = async (): Promise<CaseRecord[]> => {
  const result = await pool.query<Omit<CaseRecord, 'requirements' | 'history'>>(
    `
      SELECT
        case_id AS id,
        title,
        type,
        assigned_office AS "assignedTo",
        status,
        TO_CHAR(date_filed, 'YYYY-MM-DD') AS "dateFiled",
        description,
        employer_name AS "employerName",
        nature_of_violation AS "natureOfViolation",
        remarks,
        routing_stage AS "routingStage"
      FROM cases
      ORDER BY created_at DESC
    `,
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
): Promise<CaseRecord | null> => {
  const result = await pool.query<Omit<CaseRecord, 'requirements' | 'history'>>(
    `
      SELECT
        case_id AS id,
        title,
        type,
        assigned_office AS "assignedTo",
        status,
        TO_CHAR(date_filed, 'YYYY-MM-DD') AS "dateFiled",
        description,
        employer_name AS "employerName",
        nature_of_violation AS "natureOfViolation",
        remarks,
        routing_stage AS "routingStage"
      FROM cases
      WHERE case_id = $1
    `,
    [caseId],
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
): Promise<CaseRecord> => {
  const client = await pool.connect()

  let generatedCaseId = ''

  try {
    await client.query('BEGIN')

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
          status,
          date_filed,
          description,
          employer_name,
          nature_of_violation,
          remarks,
          routing_stage
        )
        VALUES (
          $1, $2, $3, $4, $5,
          COALESCE($6::date, CURRENT_DATE),
          $7, $8, $9, $10, $11
        )
      `,
      [
        generatedCaseId,
        input.title,
        input.type,
        input.assignedTo,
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

  const createdCase = await getCaseById(generatedCaseId)

  if (!createdCase) {
    throw new Error('Case was created but could not be retrieved.')
  }

  return createdCase
}


export const updateCase = async (
  caseId: string,
  input: UpdateCaseInput,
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
    return getCaseById(caseId)
  }

  values.push(caseId)

  const result = await pool.query(
    `
      UPDATE cases
      SET
        ${updates.join(', ')},
        updated_at = CURRENT_TIMESTAMP
      WHERE case_id = $${values.length}
      RETURNING case_id
    `,
    values,
  )

  if (result.rowCount === 0) {
    return null
  }

  return getCaseById(caseId)
}

export const updateCaseStatus = async (
  caseId: string,
  input: UpdateCaseStatusInput,
): Promise<CaseRecord | null> => {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const result = await client.query(
      `
        UPDATE cases
        SET
          status = $1,
          assigned_office = $2,
          routing_stage = $3,
          remarks = $4,
          updated_at = CURRENT_TIMESTAMP
        WHERE case_id = $5
        RETURNING case_id
      `,
      [
        input.status,
        input.assignedTo,
        input.routingStage ?? null,
        input.remarks ?? null,
        caseId,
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

  return getCaseById(caseId)
}

export const updateCaseRequirements = async (
  caseId: string,
  requirements: UpdateCaseRequirementsInput[],
): Promise<CaseRecord | null> => {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const caseResult = await client.query(
      'SELECT case_id FROM cases WHERE case_id = $1',
      [caseId],
    )

    if (caseResult.rowCount === 0) {
      await client.query('ROLLBACK')
      return null
    }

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

  return getCaseById(caseId)
}
