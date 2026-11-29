
export type DocumentCategory =
  | 'Memorandum'
  | 'Legal Opinion'
  | 'Circular'
  | 'Case Document'
  | 'Other'

export type DocumentReviewStatus =
  | 'Submitted'
  | 'For Review'
  | 'For Correction'
  | 'Verified'
export interface LegalDocument {
  id: string
  title: string
  category: DocumentCategory
  referenceNumber: string
  dateUploaded: string
  uploadedBy: string
  description: string
  keywords: string[]
  relatedCaseId?: string
  fileName: string
  fileType: string
  fileSize: string
  content: string
  reviewStatus?: DocumentReviewStatus
  reviewRemarks?: string
}

export const initialDocuments: LegalDocument[] = [
  {
    id: 'DOC-2026-0001',
    title: 'Guidelines on Employer Compliance Review',
    category: 'Memorandum',
    referenceNumber: 'MEMO-2026-001',
    dateUploaded: '2026-11-27',
    uploadedBy: 'Legal Records Office',
    description: 'Guidelines for reviewing employer compliance-related matters.',
    keywords: ['employer', 'compliance', 'review', 'guidelines'],
    relatedCaseId: 'LEG-2026-0001',
    fileName: 'employer-compliance-guidelines.pdf',
    fileType: 'PDF',
    fileSize: '1.2 MB',
    content: 'This sample memorandum outlines the general procedures for reviewing employer compliance matters.',
    reviewStatus: 'For Correction',
    reviewRemarks: 'Please review the documentary requirements.',
  },
  {
    id: 'DOC-2026-0002',
    title: 'Legal Opinion on Documentary Requirements',
    category: 'Legal Opinion',
    referenceNumber: 'LO-2026-002',
    dateUploaded: '2026-11-26',
    uploadedBy: 'Legal Records Office',
    description: 'Sample legal opinion concerning documentary requirements.',
    keywords: ['legal opinion', 'documents', 'requirements'],
    relatedCaseId: 'LEG-2026-0002',
    fileName: 'documentary-requirements-opinion.pdf',
    fileType: 'PDF',
    fileSize: '850 KB',
    content: 'This fictional legal opinion discusses the evaluation of documentary requirements.',
    reviewStatus: 'For Review',
  },
  {
    id: 'DOC-2026-0003',
    title: 'Document Verification Procedures',
    category: 'Circular',
    referenceNumber: 'CIRC-2026-003',
    dateUploaded: '2026-11-25',
    uploadedBy: 'Legal Records Office',
    description: 'Reference procedures for document verification and evaluation.',
    keywords: ['verification', 'documents', 'procedures'],
    fileName: 'document-verification-procedures.pdf',
    fileType: 'PDF',
    fileSize: '960 KB',
    content: 'This fictional circular provides general reference procedures for document verification.',
    reviewStatus: 'Verified',
  },
  {
    id: 'DOC-2026-0004',
    title: 'Employer Application Supporting Documents',
    category: 'Case Document',
    referenceNumber: 'CASE-DOC-2026-004',
    dateUploaded: '2026-11-24',
    uploadedBy: 'Legal Records Office',
    description: 'Sample supporting documents associated with an employer application.',
    keywords: ['employer', 'application', 'supporting documents'],
    relatedCaseId: 'LEG-2026-0004',
    fileName: 'employer-application-documents.pdf',
    fileType: 'PDF',
    fileSize: '2.1 MB',
    content: 'This fictional record contains sample information about an employer application.',
    reviewStatus: 'Verified',
  },
  {
    id: 'DOC-2026-0005',
    title: 'Records Assessment and Evaluation',
    category: 'Memorandum',
    referenceNumber: 'MEMO-2026-005',
    dateUploaded: '2026-11-22',
    uploadedBy: 'Legal Records Office',
    description: 'Sample memorandum about records assessment and evaluation.',
    keywords: ['records', 'assessment', 'evaluation'],
    fileName: 'records-assessment.pdf',
    fileType: 'PDF',
    fileSize: '1.5 MB',
    content: 'This sample memorandum describes general records assessment and evaluation procedures.',
    reviewStatus: 'For Correction',
    reviewRemarks: 'Please review the documentary requirements.'
  }
]
