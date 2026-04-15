import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/Button'
import { useInvoices } from '@/hooks/useSubscriptions'
import { Invoice } from '@/api'
import { cn } from '@/lib/utils'

export default function InvoiceListPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<Invoice['status'] | ''>('')
  const limit = 20

  const { data, isLoading, error } = useInvoices(page, limit, statusFilter ? { status: statusFilter } : undefined)

  const invoices = data?.data || []
  const total = data?.total || 0
  const totalPages = Math.ceil(total / limit)

  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) return <div className="text-center py-8">Loading invoices...</div>
  if (error) return <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">Failed to load invoices</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-3xl font-bold">Invoices</h1>

      {/* Status Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as Invoice['status'] | '')
            setPage(1)
          }}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Subscription ID</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Amount</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Status</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Due Date</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Created</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No invoices found
                </td>
              </tr>
            ) : (
              invoices.map((invoice: Invoice) => (
                <tr key={invoice._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-3 font-mono text-xs">{invoice.subscriptionId.substring(0, 12)}...</td>
                  <td className="px-6 py-3 font-medium text-gray-900">
                    {invoice.amount} {invoice.currency}
                  </td>
                  <td className="px-6 py-3">
                    <span className={cn('px-2 py-1 rounded text-xs font-medium', getStatusColor(invoice.status))}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-3">{new Date(invoice.dueDate).toLocaleDateString()}</td>
                  <td className="px-6 py-3 text-gray-600">{new Date(invoice.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Page {page} of {totalPages} • Total {total} invoices
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              <ChevronLeft size={16} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
