
import { Download, Eye } from 'lucide-react'

interface DocumentFileActionsProps {
  documentId: string
  fileName: string
}

const API_BASE_URL = 'http://localhost:5000/api'

export default function DocumentFileActions({
  documentId,
  fileName,
}: DocumentFileActionsProps) {
  const fileUrl = `${API_BASE_URL}/documents/${encodeURIComponent(documentId)}/file`

  return (
    <div className="flex items-center gap-2">
      <a
        href={fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        title={`View ${fileName}`}
        className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-100"
      >
        <Eye size={16} />
        View
      </a>

      <a
        href={`${fileUrl}?download=true`}
        title={`Download ${fileName}`}
        className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-2 text-sm text-white transition hover:bg-blue-700"
      >
        <Download size={16} />
        Download
      </a>
    </div>
  )
}
