import { useState } from 'react'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'
import { useSubscriptions } from '@/hooks/useSubscriptions'
import { Subscription } from '@/api'

export default function SubscriptionListPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<Subscription['status'] | ''>('')
  const limit = 20

  const { data, isLoading, error } = useSubscriptions(page, limit, statusFilter ? { status: statusFilter } : undefined)

  const subscriptions = data?.data || (Array.isArray(data) ? data : [])
  const total = data?.total || (Array.isArray(data) ? data.length : 0)

  const columns: Column<any>[] = [
    {
      header: 'User ID',
      cell: (sub) => (
        <span className="font-mono text-[10px] text-gray-400">
           {sub.userId}
        </span>
      ),
    },
    {
      header: 'Plan ID',
      cell: (sub) => (
        <span className="font-mono text-[10px] text-gray-400">
           {sub.planId}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (sub) => {
        let variant: any = 'default'
        switch (sub.status) {
          case 'active': variant = 'success'; break
          case 'trialing': variant = 'info'; break
          case 'past_due': variant = 'warning'; break
          case 'canceled': variant = 'danger'; break
          default: variant = 'default'; break
        }
        return (
          <Badge variant={variant}>
            {sub.status}
          </Badge>
        )
      },
    },
    {
      header: 'Period Start',
      cell: (sub) => new Date(sub.currentPeriodStart).toLocaleDateString('en-GB'),
    },
    {
      header: 'Period End',
      cell: (sub) => new Date(sub.currentPeriodEnd).toLocaleDateString('en-GB'),
    },
    {
      header: 'Created',
      cell: (sub) => new Date(sub.createdAt).toLocaleDateString('en-GB'),
    },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-10 flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Subscriptions</h1>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Filter by Status</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as Subscription['status'] | '')
              setPage(1)
            }}
            className="w-full sm:w-64 px-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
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
      </div>

      <DataTable
        columns={columns}
        data={subscriptions}
        isLoading={isLoading}
        error={error ? 'Failed to load subscriptions' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        emptyMessage="No subscriptions found"
      />
    </div>
  )
}
