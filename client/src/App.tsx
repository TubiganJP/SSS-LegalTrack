import { useState } from 'react'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import CaseManagement from './pages/CaseManagement'
import { initialCases } from './types/legalCase'
import type { LegalCase } from './types/legalCase'
import DocumentRouting from './pages/DocumentRouting'
import LegalDocumentSearch from './pages/LegalDocumentSearch'
import { initialDocuments, type LegalDocument } from './types/legalDocument'
import DocumentManagement from './pages/DocumentManagement'
import ReportsAnalytics from './pages/ReportsAnalytics'

export type PageName =
  | 'Dashboard'
  | 'Case Management'
  | 'Document Routing'
  | 'Legal Document Search'
  | 'Document Management'
  | 'Reports & Analytics'

function App() {
  const [currentPage, setCurrentPage] = useState<PageName>('Dashboard')
  const [documents, setDocuments] = useState<LegalDocument[]>(initialDocuments)
  const [cases, setCases] = useState<LegalCase[]>(initialCases)

  return (
    <DashboardLayout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
    >
      {currentPage === 'Dashboard' && (
        <Dashboard
          cases={cases}
          documents={documents}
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
    </DashboardLayout>
  )
}

export default App