import { useParams, useNavigate, Link } from 'react-router-dom'
import { useFlashcard } from '@/hooks/useFlashcards'
import { useClient } from '@/hooks/useClients'
import {
  ArrowLeft,
  Calendar,
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Archive,
  AlertTriangle
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function FlashcardDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: flashcard, isLoading, error } = useFlashcard(id || '')

  // Also fetch user details to show who owns this card
  const { data: client } = useClient(flashcard?.userId || '')

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />
      case 'in_progress':
        return <Clock className="w-5 h-5 text-blue-500" />
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'deleted':
        return <Trash2 className="w-5 h-5 text-gray-400" />
      case 'archived':
        return <Archive className="w-5 h-5 text-yellow-600" />
      case 'is_existed':
        return <AlertCircle className="w-5 h-5 text-orange-500" />
      default:
        return null
    }
  }

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'deleted':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'archived':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'is_existed':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading flashcard details...</div>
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
          <ArrowLeft className="w-4 h-4" /> Back to list
        </button>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/flashcards')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            title="Back to list"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Flashcard Details</h1>
        </div>
        <div className={cn(
          "inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold capitalize shadow-sm",
          getStatusClass(flashcard.status)
        )}>
          {getStatusIcon(flashcard.status)}
          {flashcard.status.replace('_', ' ')}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Main Content: Word */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b bg-gray-50">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">Word</h2>
            </div>
            <div className="p-8 min-h-[200px] flex items-center justify-center text-center">
              <p className="text-4xl font-bold text-gray-800 leading-relaxed">
                {flashcard.word}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar Info: Meta Data */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Metadata</h3>

            <div className="space-y-5">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                  <User className="w-4 h-4" /> User (Owner)
                </div>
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

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                  <Calendar className="w-4 h-4" /> Created At
                </div>
                <div className="text-sm font-semibold text-gray-800">
                  {new Date(flashcard.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                  <Clock className="w-4 h-4" /> Last Updated
                </div>
                <div className="text-sm font-semibold text-gray-800">
                  {new Date(flashcard.updatedAt).toLocaleString()}
                </div>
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
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-widest">Debug Info</h3>
            <div className="text-[11px] font-mono bg-gray-50 p-3 rounded border overflow-x-auto whitespace-pre">
              {JSON.stringify(flashcard, null, 2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
