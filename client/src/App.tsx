
import { useState } from 'react'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import CaseManagement from './pages/CaseManagement'
import { initialCases } from './types/legalCase'
import type { LegalCase } from './types/legalCase'
import DocumentRouting from './pages/DocumentRouting'
import LegalDocumentSearch from './pages/LegalDocumentSearch'

export type PageName =
  | 'Dashboard'
  | 'Case Management'
  | 'Document Routing'
  | 'Legal Document Search'

function App() {
  const [currentPage, setCurrentPage] =
    useState<PageName>('Dashboard')

  const [cases, setCases] =
    useState<LegalCase[]>(initialCases)

  return (
    <DashboardLayout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
    >
      {currentPage === 'Dashboard' && <Dashboard />}

      {currentPage === 'Case Management' && (
        <CaseManagement
          cases={cases}
          setCases={setCases}
        />
      )}
      {currentPage === 'Document Routing' && (
        <DocumentRouting
          cases={cases}
          setCases={setCases}
        />
      )}
      {currentPage === 'Legal Document Search' && (
        <LegalDocumentSearch />
      )}
    </DashboardLayout>
  )
}

export default App
