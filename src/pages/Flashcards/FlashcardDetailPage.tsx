import {
  Calendar,
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Archive,
  AlertTriangle,
} from 'lucide-react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useFlashcard } from '@/hooks/useFlashcards'
import { useClient } from '@/hooks/useClients'
import { cn } from '@/lib/utils'
import { DetailPageLayout, DetailSection, DetailField, ActionsCard } from '@/components/DetailPageLayout'

const statusIcon = (status: string) => {
  switch (status) {
    case 'active': return <CheckCircle2 className="w-4 h-4 text-green-500" />
    case 'in_progress': return <Clock className="w-4 h-4 text-blue-500" />
    case 'error': return <AlertCircle className="w-4 h-4 text-red-500" />
    case 'deleted': return <Trash2 className="w-4 h-4 text-gray-400" />
    case 'archived': return <Archive className="w-4 h-4 text-yellow-600" />
    case 'is_existed': return <AlertCircle className="w-4 h-4 text-orange-500" />
    default: return null
  }
}

const statusClass = (status: string) => {
  switch (status) {
    case 'active': return 'bg-green-100 text-green-800 border-green-200'
    case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200'
    case 'error': return 'bg-red-100 text-red-800 border-red-200'
    case 'deleted': return 'bg-gray-100 text-gray-800 border-gray-200'
    case 'archived': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'is_existed': return 'bg-orange-100 text-orange-800 border-orange-200'
    default: return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

export default function FlashcardDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: flashcard, isLoading, error } = useFlashcard(id || '')
  const { data: client } = useClient(flashcard?.userId || '')

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading flashcard details…</div>

  if (error || !flashcard) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>Error loading flashcard or flashcard not found</span>
        </div>
        <button
          onClick={() => navigate('/dashboard/flashcards')}
          className="mt-4 text-blue-600 hover:underline flex items-center gap-1"
        >
          ← Back to list
        </button>
      </div>
    )
  }

  const StatusBadge = () => (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold capitalize',
      statusClass(flashcard.status)
    )}>
      {statusIcon(flashcard.status)}
      {flashcard.status.replace('_', ' ')}
    </span>
  )

  return (
    <DetailPageLayout
      title="Flashcard Details"
      backTo="/dashboard/flashcards"
      headerExtra={<StatusBadge />}
      actions={
        <ActionsCard
          footer={
            <>
              <p>Created: {new Date(flashcard.createdAt).toLocaleString()}</p>
              <p>Updated: {new Date(flashcard.updatedAt).toLocaleString()}</p>
            </>
          }
        >
          <div className="text-sm text-gray-500 italic">No actions available</div>
        </ActionsCard>
      }
    >
      {/* Word card */}
      <DetailSection title="Word">
        <div className="min-h-[140px] flex items-center justify-center">
          <p className="text-4xl font-bold text-gray-800 leading-relaxed text-center">
            {flashcard.word}
          </p>
        </div>
      </DetailSection>

      {/* Metadata */}
      <DetailSection title="Metadata">
        <div className="space-y-5">
          <DetailField label="User (Owner)">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" />
              {client ? (
                <Link
                  to={`/dashboard/clients/${flashcard.userId}`}
                  className="text-blue-600 hover:underline font-semibold"
                >
                  {client.email}
                </Link>
              ) : (
                <span className="text-sm font-mono text-gray-800 break-all">{flashcard.userId}</span>
              )}
            </div>
          </DetailField>

          <DetailField label="Status">
            <StatusBadge />
          </DetailField>

          <div className="grid grid-cols-2 gap-6">
            <DetailField label="Created At">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                {new Date(flashcard.createdAt).toLocaleString()}
              </div>
            </DetailField>
            <DetailField label="Last Updated">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-gray-400" />
                {new Date(flashcard.updatedAt).toLocaleString()}
              </div>
            </DetailField>
          </div>

          {flashcard.isReported && (
            <div className="pt-4 border-t">
              <div className="bg-red-50 border border-red-200 p-3 rounded-lg flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-red-800">Reported Content</p>
                  <p className="text-xs text-red-700 mt-1">
                    This card has been reported for verification. Check the reports section for details.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </DetailSection>

      {/* Debug Info */}
      <DetailSection title="Debug Info">
        <div className="text-[11px] font-mono bg-gray-50 p-3 rounded border overflow-x-auto whitespace-pre">
          {JSON.stringify(flashcard, null, 2)}
        </div>
      </DetailSection>
    </DetailPageLayout>
  )
}
