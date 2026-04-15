import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFlashcardReports, useResolveFlashcardReport } from '@/hooks/useFlashcards'
import { AlertTriangle, CheckCircle2, MoreHorizontal, Eye, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function FlashcardReportsPage() {
  const [page, setPage] = useState(1)
  const [isAdminChecked, setIsAdminChecked] = useState(false)
  const limit = 20

  const { data, isLoading, error } = useFlashcardReports(page, limit, isAdminChecked)
  const reports = data?.data || []
  const total = data?.total || 0
  const totalPages = Math.ceil(total / limit)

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

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error loading flashcard reports
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Flashcard Reports</h1>
        <div className="flex bg-white rounded-lg p-1 border shadow-sm">
          <button
            onClick={() => { setIsAdminChecked(false); setPage(1); }}
            className={cn(
              "px-4 py-1.5 text-sm font-medium rounded-md transition-all",
              !isAdminChecked ? "bg-red-100 text-red-800 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            Pending
          </button>
          <button
            onClick={() => { setIsAdminChecked(true); setPage(1); }}
            className={cn(
              "px-4 py-1.5 text-sm font-medium rounded-md transition-all",
              isAdminChecked ? "bg-green-100 text-green-800 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            Reviewed
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mb-4"></div>
          <p className="text-gray-500">Loading reports...</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Flashcard</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Reason</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {reports.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-medium">
                        No reports found in this section
                      </td>
                    </tr>
                  ) : (
                    reports.map((report) => (
                      <tr key={report._id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-blue-600">
                          <Link to={`/dashboard/flashcards/${report.flashcardId}`} className="hover:underline flex items-center gap-1.5">
                            <Eye className="w-4 h-4" />
                            {report.flashcardId.substring(0, 8)}...
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          <span className="line-clamp-1">{report.reason}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 font-mono text-xs">
                          {report.userId.substring(0, 8)}...
                        </td>
                        <td className="px-6 py-4 text-sm">
                          {report.isAdminChecked ? (
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold",
                              report.isVerified ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                            )}>
                              {report.isVerified ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              {report.isVerified ? 'Verified' : 'Rejected'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                              <AlertTriangle className="w-3 h-3" />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {!report.isAdminChecked && (
                            <button
                              onClick={() => {
                                setResolvingId(report._id);
                                setIsVerified(false);
                                setNote('');
                              }}
                              className="text-blue-600 hover:text-blue-900 font-bold text-sm bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-md transition-colors"
                            >
                              Resolve
                            </button>
                          )}
                          {report.isAdminChecked && report.note && (
                            <div className="group relative inline-block text-left">
                              <button className="text-gray-400 hover:text-gray-600">
                                <MoreHorizontal className="w-5 h-5" />
                              </button>
                              <div className="hidden group-hover:block absolute right-0 z-10 w-48 bg-gray-900 text-white text-xs p-2 rounded shadow-lg">
                                <strong>Note:</strong> {report.note}
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="mt-6 flex justify-between items-center bg-gray-50 p-4 rounded-xl border">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              Total Reports: <span className="text-gray-900">{total}</span>
            </div>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-3 py-1.5 border bg-white rounded-lg text-sm font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
              <div className="flex items-center px-4 text-sm font-bold text-gray-700">
                {page} / {totalPages || 1}
              </div>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 border bg-white rounded-lg text-sm font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* Resolve Modal */}
      {resolvingId && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setResolvingId(null)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-middle bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-8 pt-8 pb-6">
                <h3 className="text-2xl font-bold text-gray-900 leading-tight mb-2">Resolve Data Issue</h3>
                <p className="text-gray-500 text-sm mb-8">Investigate the reported content and provide a resolution.</p>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-xl border">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="isVerified" 
                        checked={isVerified} 
                        onChange={() => setIsVerified(true)} 
                        className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500" 
                      />
                      <span className={cn("text-sm font-bold transition-colors", isVerified ? "text-blue-700" : "text-gray-500")}>Verified / Fix applied</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="isVerified" 
                        checked={!isVerified} 
                        onChange={() => setIsVerified(false)} 
                        className="w-5 h-5 text-gray-400 border-gray-300 focus:ring-blue-500" 
                      />
                      <span className={cn("text-sm font-bold transition-colors", !isVerified ? "text-gray-700" : "text-gray-500")}>Rejected / No issue</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 px-1">Internal Admin Note</label>
                    <textarea
                      rows={4}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Explain what was checked or why the report was rejected..."
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-gray-800 text-sm placeholder:text-gray-400"
                    />
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-8 py-6 flex flex-row-reverse gap-3">
                <button
                  type="button"
                  onClick={handleResolve}
                  disabled={resolveMutation.isPending}
                  className="inline-flex justify-center px-6 py-2.5 bg-blue-600 border border-transparent rounded-xl font-bold text-white shadow-lg shadow-blue-200 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:shadow-none"
                >
                  {resolveMutation.isPending ? 'Processing...' : 'Submit Resolution'}
                </button>
                <button
                  type="button"
                  onClick={() => setResolvingId(null)}
                  className="inline-flex justify-center px-6 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-gray-600 shadow-sm hover:bg-gray-50 focus:outline-none transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
