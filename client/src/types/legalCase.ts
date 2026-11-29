
export type CaseStatus =
  | 'Under Review'
  | 'Pending'
  | 'Completed'
  | 'For Correction'

export interface CaseHistory {
  id: string
  status: CaseStatus
  office: string
  date: string
  remarks: string
}

export interface LegalCase {
  id: string
  title: string
  type: string
  assignedTo: string
  status: CaseStatus
  dateFiled: string
  description: string
  employerName?: string
  natureOfViolation?: string
  requirements?: string[]
  remarks?: string
  history?: CaseHistory[]
  routingStage?: 'Initial Review' | 'DL Preparation' | 'DL Service'
}

export const initialCases: LegalCase[] = [
  {
    id: 'LEG-2026-0001',
    title: 'Employer Compliance Review',
    type: 'Compliance',
    assignedTo: 'EDMD',
    status: 'Under Review',
    dateFiled: 'Nov 27, 2026',
    description:
      'A sample case for reviewing employer compliance documents and related requirements.',
    requirements: [
      'Application Form',
      'Supporting Documents',
    ],
  },
  {
    id: 'LEG-2026-0002',
    title: 'Legal Opinion Request',
    type: 'Legal Opinion',
    assignedTo: 'Lawyer',
    status: 'Pending',
    dateFiled: 'Nov 26, 2026',
    description:
      'A sample request requiring legal evaluation and preparation of an opinion.',
    requirements: [
      'Application Form',
      'Other Attachments',
    ],
  },
  {
    id: 'LEG-2026-0003',
    title: 'Document Verification',
    type: 'Documentation',
    assignedTo: 'Clerk',
    status: 'For Correction',
    dateFiled: 'Nov 25, 2026',
    description:
      'A sample application returned for correction due to incomplete documentation.',
    requirements: [
      'Application Form',
      'Employer Records',
    ],
  },
  {
    id: 'LEG-2026-0004',
    title: 'Employer Application Review',
    type: 'Application',
    assignedTo: 'AO',
    status: 'Completed',
    dateFiled: 'Nov 24, 2026',
    description:
      'A sample employer application that has completed the review process.',
    requirements: [
      'Application Form',
      'Supporting Documents',
      'Employer Records',
      'Other Attachments',
    ],
  },
  {
    id: 'LEG-2026-0005',
    title: 'Records Assessment',
    type: 'Records',
    assignedTo: 'Clerk',
    status: 'Pending',
    dateFiled: 'Nov 22, 2026',
    description:
      'A sample case awaiting initial document verification.',
    requirements: [],
  },
]
