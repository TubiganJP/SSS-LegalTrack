import readline from 'node:readline'
import { createInterface } from 'node:readline/promises'
import type { PoolClient } from 'pg'
import pool from '../config/database.js'
import { hashPassword } from '../services/authService.js'

const MAX_NAME_LENGTH = 150
const MAX_USERNAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 150
const MIN_PASSWORD_LENGTH = 12
const MAX_PASSWORD_BYTES = 1024
const BOOTSTRAP_LOCK_KEY = 'sss-legaltrack-first-administrator-bootstrap'

class BootstrapRefusal extends Error {}

async function ask(question: string): Promise<string> {
  const input = createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  try {
    return (await input.question(question)).trim()
  } finally {
    input.close()
  }
}

function askHidden(question: string): Promise<string> {
  const input = process.stdin
  if (!input.isTTY || typeof input.setRawMode !== 'function') {
    return Promise.reject(new BootstrapRefusal(
      'A TTY is required for hidden password entry. Run this command in an interactive terminal.',
    ))
  }

  readline.emitKeypressEvents(input)
  process.stdout.write(question)
  input.setRawMode(true)
  input.resume()

  return new Promise((resolve, reject) => {
    let password = ''

    const restoreTerminal = () => {
      input.off('keypress', onKeypress)
      input.setRawMode(false)
      process.stdout.write('\n')
    }

    const onKeypress = (character: string, key: readline.Key) => {
      if (key.ctrl && key.name === 'c') {
        restoreTerminal()
        reject(new BootstrapRefusal('Bootstrap cancelled.'))
        return
      }

      if (key.name === 'return' || key.name === 'enter') {
        restoreTerminal()
        resolve(password)
        return
      }

      if (key.name === 'backspace') {
        password = Array.from(password).slice(0, -1).join('')
        return
      }

      if (!key.ctrl && !key.meta && character) password += character
    }

    input.on('keypress', onKeypress)
  })
}

function validateAccountFields(
  fullName: string,
  username: string,
  email: string | null,
): void {
  if (!fullName || fullName.length > MAX_NAME_LENGTH) {
    throw new BootstrapRefusal(`Full name is required and must be at most ${MAX_NAME_LENGTH} characters.`)
  }

  if (
    username.length < 3 ||
    username.length > MAX_USERNAME_LENGTH ||
    !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(username)
  ) {
    throw new BootstrapRefusal(
      `Username must be 3-${MAX_USERNAME_LENGTH} characters, start with a letter or number, and contain only letters, numbers, dots, underscores, or hyphens.`,
    )
  }

  if (email && (
    email.length > MAX_EMAIL_LENGTH ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  )) {
    throw new BootstrapRefusal(`Email must be valid and at most ${MAX_EMAIL_LENGTH} characters.`)
  }
}

async function getAllowedOfficeValues(client: PoolClient): Promise<string[]> {
  const result = await client.query<{ definition: string }>(`
    SELECT pg_get_constraintdef(oid) AS definition
    FROM pg_constraint
    WHERE conrelid = 'users'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%office%'
  `)

  const listConstraints = result.rows.filter(({ definition }) =>
    /\bIN\s*\(|\bANY\s*\(/i.test(definition),
  )

  if (listConstraints.length !== 1) {
    throw new BootstrapRefusal(
      'Could not unambiguously determine the allowed office values from the users table constraint.',
    )
  }

  const officeValues = Array.from(
    listConstraints[0].definition.matchAll(/'((?:[^']|'')*)'/g),
    (match) => match[1].replace(/''/g, "'"),
  )

  if (officeValues.length === 0) {
    throw new BootstrapRefusal('The users office constraint did not expose a supported value list.')
  }

  return officeValues
}

async function createInitialAdministrator(
  fullName: string,
  username: string,
  email: string | null,
  office: string,
  passwordHash: string,
  dryRun: boolean,
): Promise<void> {
  const client = await pool.connect()
  let transactionOpen = false

  try {
    await client.query('BEGIN')
    transactionOpen = true

    // Serialize bootstrap attempts, including attempts from separate processes.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [BOOTSTRAP_LOCK_KEY])

    const administrator = await client.query(
      "SELECT 1 FROM users WHERE role = 'Administrator' LIMIT 1",
    )
    if (administrator.rowCount) {
      throw new BootstrapRefusal('An Administrator account already exists; no account was created.')
    }

    const allowedOffices = await getAllowedOfficeValues(client)
    if (!allowedOffices.includes(office)) {
      throw new BootstrapRefusal(`Office must match one of the database values: ${allowedOffices.join(', ')}.`)
    }

    const usernameExists = await client.query(
      'SELECT 1 FROM users WHERE username = $1 LIMIT 1',
      [username],
    )
    if (usernameExists.rowCount) {
      throw new BootstrapRefusal('That username is already in use.')
    }

    if (email) {
      const emailExists = await client.query(
        'SELECT 1 FROM users WHERE email = $1 LIMIT 1',
        [email],
      )
      if (emailExists.rowCount) {
        throw new BootstrapRefusal('That email is already in use.')
      }
    }

    await client.query(
      `
        INSERT INTO users (full_name, username, email, password_hash, office, role, is_active)
        VALUES ($1, $2, $3, $4, $5, 'Administrator', TRUE)
      `,
      [fullName, username, email, passwordHash, office],
    )

    if (dryRun) {
      await client.query('ROLLBACK')
    } else {
      await client.query('COMMIT')
    }
    transactionOpen = false
  } catch (error) {
    if (transactionOpen) {
      try {
        await client.query('ROLLBACK')
      } catch {
        // Keep the original failure private and report a generic result below.
      }
    }

    if (error instanceof BootstrapRefusal) throw error

    const databaseError = error as { code?: string }
    if (databaseError.code === '23505') {
      throw new BootstrapRefusal('The username or email is already in use; no account was created.')
    }
    if (databaseError.code === '23514') {
      throw new BootstrapRefusal('The selected office is not allowed by the users table constraint.')
    }
    throw new Error('Database operation failed.')
  } finally {
    client.release()
  }
}

async function runBootstrap(): Promise<void> {
  let databaseConnectionStarted = false
  try {
    const dryRun = process.argv.includes('--dry-run')
    const fullName = await ask('Administrator full name: ')
    const username = await ask('Username: ')
    const emailInput = await ask('Email (optional, press Enter to skip): ')
    const email = emailInput ? emailInput.toLowerCase() : null

    validateAccountFields(fullName, username, email)

    databaseConnectionStarted = true
    const connection = await pool.connect()
    let allowedOffices: string[]
    try {
      allowedOffices = await getAllowedOfficeValues(connection)
    } finally {
      connection.release()
    }

    process.stdout.write(`Allowed office values: ${allowedOffices.join(', ')}\n`)
    const office = await ask('Office (enter one value exactly as shown): ')
    if (!allowedOffices.includes(office)) {
      throw new BootstrapRefusal('Selected office is not one of the database-approved values.')
    }

    const password = await askHidden('Password (input hidden): ')
    const passwordConfirmation = await askHidden('Confirm password (input hidden): ')
    if (password !== passwordConfirmation) {
      throw new BootstrapRefusal('Passwords do not match.')
    }
    if (
      Array.from(password).length < MIN_PASSWORD_LENGTH ||
      Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES
    ) {
      throw new BootstrapRefusal(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters and no more than ${MAX_PASSWORD_BYTES} UTF-8 bytes.`,
      )
    }

    process.stdout.write('\nInitial Administrator account\n')
    process.stdout.write(`Name: ${fullName}\nUsername: ${username}\nEmail: ${email ?? '(none)'}\nOffice: ${office}\nRole: Administrator\n`)
    const confirmationPrompt = dryRun
      ? 'Validate this account without saving it? Type YES to continue: '
      : 'Create this account? Type YES to continue: '
    const confirmation = await ask(confirmationPrompt)
    if (confirmation !== 'YES') throw new BootstrapRefusal('Bootstrap cancelled; no account was created.')

    const passwordHash = await hashPassword(password)
    await createInitialAdministrator(fullName, username, email, office, passwordHash, dryRun)
    process.stdout.write(dryRun
      ? 'Bootstrap validation succeeded; transaction was rolled back and no account was created.\n'
      : 'Initial Administrator account created successfully.\n')
  } catch (error) {
    if (error instanceof BootstrapRefusal) {
      console.error(error.message)
    } else {
      console.error(databaseConnectionStarted
        ? 'Bootstrap failed because the database operation could not be completed.'
        : 'Bootstrap failed before connecting to the database.')
    }
    process.exitCode = 1
  } finally {
    await pool.end().catch(() => {
      console.error('Unable to close the database pool cleanly.')
    })
  }
}

void runBootstrap()
