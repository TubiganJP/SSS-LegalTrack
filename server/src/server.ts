
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pool from './config/database.js'
import caseRoutes from './routes/caseRoutes.js'
import documentRoutes from './routes/documentRoutes.js'
import path from 'node:path'

dotenv.config()

const app = express()
const PORT = Number(process.env.PORT) || 5000

app.use(cors())
app.use(express.json())
app.use(
  '/uploads',
  express.static(path.join(process.cwd(), 'uploads')),
)
app.use('/api/cases', caseRoutes)
app.use('/api/documents', documentRoutes)

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to SSS LegalTrack API.',
    version: '1.0.0',
    status: 'Running',
  })
})

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'SSS LegalTrack API is running.',
  })
})

app.get('/api/db-health', async (_req, res) => {
  try {
    const result = await pool.query('SELECT current_database()')

    res.status(200).json({
      success: true,
      message: 'PostgreSQL connection successful.',
      database: result.rows[0].current_database,
    })
  } catch (error) {
    console.error('Database connection failed:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to connect to PostgreSQL.',
    })
  }
})

app.listen(PORT, () => {
  console.log(`SSS LegalTrack API running at http://localhost:${PORT}`)
})
