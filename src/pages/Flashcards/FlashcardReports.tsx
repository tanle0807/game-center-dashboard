import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFlashcardReports, useResolveFlashcardReport } from '@/hooks/useFlashcards'
import { AlertTriangle, CheckCircle2, Eye, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/Button'

export default function FlashcardReportsPage() {
  const [page, setPage] = useState(1)
  const [isAdminChecked, setIsAdminChecked] = useState(false)
  const limit = 20

  const { data, isLoading, error } = useFlashcardReports(page, limit, isAdminChecked)
  const reports = data?.data || []
  const total = data?.total || 0

  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [isVerified, setIsVerified] = useState(false)

  const resolveMutation = useResolveFlashcardReport(resolvingId || '')

  const handleResolve = () => {
    if (!resolvingId) return

    resolveMutation.mutate(
      {
        isAdminChecked: true,
        isVerified,
        note,
      },
      {
        onSuccess: () => {
          setResolvingId(null)
          setNote('')
          setIsVerified(false)
        },
      }
    )
  }

  const columns: Column<any>[] = [
    {
      header: 'Flashcard',
      cell: (report) => (
        <Link 
          to={`/dashboard/flashcards/${report.flashcardId}`} 
          className="text-blue-500 hover:text-blue-700 font-medium flex items-center gap-1.5"
        >
          <Eye className="w-4 h-4" />
          {report.flashcardId.substring(0, 8)}...
        </Link>
      ),
    },
    {
      header: 'Reason',
      cell: (report) => (
        <div className="max-w-xs truncate text-gray-700">
          {report.reason}
        </div>
      ),
    },
    {
      header: 'User',
      cell: (report) => (
        <span className="text-gray-400 font-mono text-xs">
          {report.userId.substring(0, 8)}...
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (report) => (
        report.isAdminChecked ? (
          <Badge 
            variant={report.isVerified ? 'success' : 'default'}
            className="gap-1.5"
          >
            {report.isVerified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            {report.isVerified ? 'Verified' : 'Rejected'}
          </Badge>
        ) : (
          <Badge variant="warning" className="gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Pending
          </Badge>
        )
      ),
    },
    {
      header: 'Date',
      cell: (report) => new Date(report.createdAt).toLocaleDateString('en-GB'),
    },
    {
      header: 'Actions',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (report) => (
        <div className="flex justify-end items-center gap-3">
          {!report.isAdminChecked && (
            <button
              onClick={() => {
                setResolvingId(report._id);
                setIsVerified(false);
                setNote('');
              }}
              className="text-blue-500 hover:text-blue-700 font-semibold text-sm"
            >
              Resolve
            </button>
          )}
          {report.isAdminChecked && report.note && (
            <div className="group relative">
               <span className="text-gray-400 text-xs cursor-help border-b border-dotted border-gray-300">View Note</span>
               <div className="hidden group-hover:block absolute right-0 bottom-full mb-2 z-10 w-48 bg-gray-900 text-white text-[10px] p-2 rounded-lg shadow-xl translate-y-[-5px]">
                  <strong>Note:</strong> {report.note}
               </div>
            </div>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="p-8">
      <div className="mb-10 flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Flashcard Reports</h1>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => { setIsAdminChecked(false); setPage(1); }}
            className={cn(
              "px-6 py-2 text-sm font-semibold rounded-lg transition-all",
              !isAdminChecked ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            Pending
          </button>
          <button
            onClick={() => { setIsAdminChecked(true); setPage(1); }}
            className={cn(
              "px-6 py-2 text-sm font-semibold rounded-lg transition-all",
              isAdminChecked ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            Reviewed
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={reports}
        isLoading={isLoading}
        error={error ? 'Error loading flashcard reports' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        emptyMessage="No reports found"
      />

      {/* Resolve Modal */}
      {resolvingId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full mx-4 border border-gray-100">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Resolve Report</h3>
            <p className="text-gray-500 mb-8 text-sm">Review the reported content and decide on a resolution.</p>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <button
                  onClick={() => setIsVerified(true)}
                  className={cn(
                    "flex items-center justify-center gap-2 py-3 rounded-lg border-2 transition-all font-bold text-sm",
                    isVerified 
                      ? "bg-green-50 border-green-500 text-green-700" 
                      : "bg-white border-transparent text-gray-400 hover:border-gray-200"
                  )}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Verify Issue
                </button>
                <button
                  onClick={() => setIsVerified(false)}
                  className={cn(
                    "flex items-center justify-center gap-2 py-3 rounded-lg border-2 transition-all font-bold text-sm",
                    !isVerified 
                      ? "bg-red-50 border-red-500 text-red-700" 
                      : "bg-white border-transparent text-gray-400 hover:border-gray-200"
                  )}
                >
                  <XCircle className="w-4 h-4" />
                  Reject Report
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Resolution Note</label>
                <textarea
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Provide internal details about this resolution..."
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none text-gray-800 text-sm"
                />
              </div>
            </div>

            <div className="mt-8 flex gap-3 justify-end">
              <Button variant="outline" className="border-gray-200" onClick={() => setResolvingId(null)}>
                Cancel
              </Button>
              <Button
                onClick={handleResolve}
                disabled={resolveMutation.isPending}
              >
                {resolveMutation.isPending ? 'Processing...' : 'Submit Resolution'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
