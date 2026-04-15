import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/Button'
import { useSubscriptions } from '@/hooks/useSubscriptions'
import { Subscription } from '@/api'
import { cn } from '@/lib/utils'

export default function SubscriptionListPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<Subscription['status'] | ''>('')
  const limit = 20

  const { data, isLoading, error } = useSubscriptions(page, limit, statusFilter ? { status: statusFilter } : undefined)

  const subscriptions = data?.data || []
  const total = data?.total || 0
  const totalPages = Math.ceil(total / limit)

  const getStatusColor = (status: Subscription['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'trialing':
        return 'bg-blue-100 text-blue-800'
      case 'past_due':
        return 'bg-orange-100 text-orange-800'
      case 'canceled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) return <div className="text-center py-8">Loading subscriptions...</div>
  if (error) return <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">Failed to load subscriptions</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-3xl font-bold">Subscriptions</h1>

      {/* Status Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as Subscription['status'] | '')
            setPage(1)
          }}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="trialing">Trialing</option>
          <option value="past_due">Past Due</option>
          <option value="canceled">Canceled</option>
          <option value="unpaid">Unpaid</option>
          <option value="incomplete">Incomplete</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">User ID</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Plan ID</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Status</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Period Start</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Period End</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-700">Created</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  No subscriptions found
                </td>
              </tr>
            ) : (
              subscriptions.map((sub: Subscription) => (
                <tr key={sub._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-3 font-mono text-xs">{sub.userId.substring(0, 12)}...</td>
                  <td className="px-6 py-3 font-mono text-xs">{sub.planId.substring(0, 12)}...</td>
                  <td className="px-6 py-3">
                    <span className={cn('px-2 py-1 rounded text-xs font-medium', getStatusColor(sub.status))}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-6 py-3">{new Date(sub.currentPeriodStart).toLocaleDateString()}</td>
                  <td className="px-6 py-3">{new Date(sub.currentPeriodEnd).toLocaleDateString()}</td>
                  <td className="px-6 py-3 text-gray-600">{new Date(sub.createdAt).toLocaleDateString()}</td>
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
            Page {page} of {totalPages} • Total {total} subscriptions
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
