
import { useEffect, useState } from 'react'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import CaseManagement from './pages/CaseManagement'
import DocumentRouting from './pages/DocumentRouting'
import LegalDocumentSearch from './pages/LegalDocumentSearch'
import DocumentManagement from './pages/DocumentManagement'
import ReportsAnalytics from './pages/ReportsAnalytics'

import type { LegalCase } from './types/legalCase'
import type { LegalDocument } from './types/legalDocument'

import {
  fetchCases,
  fetchDocuments,
  fetchDashboardSummary,
  type DashboardSummary,
} from './services/legalTrackApi'

export type PageName =
  | 'Dashboard'
  | 'Case Management'
  | 'Document Routing'
  | 'Legal Document Search'
  | 'Document Management'
  | 'Reports & Analytics'

function App() {
  const [currentPage, setCurrentPage] = useState<PageName>('Dashboard')

  const [documents, setDocuments] = useState<LegalDocument[]>([])
  const [cases, setCases] = useState<LegalCase[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dashboardData, setDashboardData] = useState<DashboardSummary | null>(null)
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  async function loadDashboard() {
    try {
      setDashboardLoading(true)
      setDashboardError('')
      setDashboardData(await fetchDashboardSummary())
    } catch (err) {
      console.error('Failed to load dashboard summary:', err)
      setDashboardError('Unable to load dashboard data. Check that the backend server and PostgreSQL are running.')
    } finally {
      setDashboardLoading(false)
    }
  }

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      try {
        setLoading(true)
        setError('')

        const [caseData, documentData] = await Promise.all([
          fetchCases(),
          fetchDocuments(),
        ])

        if (isMounted) {
          setCases(caseData)
          setDocuments(documentData)
        }
      } catch (err) {
        console.error('Failed to load application data:', err)

        if (isMounted) {
          setError(
            'Unable to connect to the database. Please check that the backend server and PostgreSQL are running.',
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadData()
    void loadDashboard()

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <DashboardLayout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
    >
      {loading ? (
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="text-sm text-slate-500">
              Loading SSS LegalTrack data...
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">
            Database Connection Error
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Retry Connection
          </button>
        </div>
      ) : (
        <>
          {currentPage === 'Dashboard' && (
            <Dashboard
              summary={dashboardData}
              loading={dashboardLoading}
              error={dashboardError}
              onRetry={() => void loadDashboard()}
              onNavigate={setCurrentPage}
            />
          )}

          {currentPage === 'Case Management' && (
            <CaseManagement
              cases={cases}
              setCases={setCases}
              documents={documents}
              setDocuments={setDocuments}
            />
          )}

          {currentPage === 'Document Routing' && (
            <DocumentRouting
              cases={cases}
              setCases={setCases}
              documents={documents}
              setDocuments={setDocuments}
            />
          )}

          {currentPage === 'Legal Document Search' && (
            <LegalDocumentSearch documents={documents} />
          )}

          {currentPage === 'Document Management' && (
            <DocumentManagement
              documents={documents}
              setDocuments={setDocuments}
              cases={cases}
            />
          )}

          {currentPage === 'Reports & Analytics' && (
            <ReportsAnalytics
              cases={cases}
              documents={documents}
            />
          )}
        </>
      )}
    </DashboardLayout>
  )
}

export default App
