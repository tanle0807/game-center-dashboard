import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'
import { useInvoices } from '@/hooks/useSubscriptions'
import { Invoice } from '@/api'

export default function InvoiceListPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<Invoice['status'] | ''>('')
  const limit = 20
  const navigate = useNavigate()

  const { data, isLoading, error } = useInvoices(page, limit, statusFilter ? { status: statusFilter } : undefined)

  const invoices = data?.data || []
  const total = data?.total || 0

  const columns: Column<any>[] = [
    {
      header: 'Subscription ID',
      cell: (invoice) => (
        <span className="font-mono text-[10px] text-gray-400">
          {invoice.subscriptionId}
        </span>
      ),
    },
    {
      header: 'Amount',
      cell: (invoice) => (
        <span className="font-bold text-gray-900">
          {invoice.amount} {invoice.currency}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (invoice) => {
        let variant: any = 'default'
        switch (invoice.status) {
          case 'paid': variant = 'success'; break
          case 'pending': variant = 'warning'; break
          case 'failed': variant = 'danger'; break
        }
        return (
          <Badge variant={variant}>
            {invoice.status}
          </Badge>
        )
      },
    },
    {
      header: 'Due Date',
      cell: (invoice) => new Date(invoice.dueDate).toLocaleDateString('en-GB'),
    },
    {
      header: 'Created',
      cell: (invoice) => new Date(invoice.createdAt).toLocaleDateString('en-GB'),
    },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-10 flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Invoices</h1>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Filter by Status</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as Invoice['status'] | '')
              setPage(1)
            }}
            className="w-full sm:w-64 px-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={invoices}
        isLoading={isLoading}
        error={error ? 'Failed to load invoices' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        // onRowClick={(invoice) => {
        //   if (invoice.userId) navigate(`/dashboard/clients/${invoice.userId}`)
        // }}
        emptyMessage="No invoices found"
      />
    </div>
  )
}
