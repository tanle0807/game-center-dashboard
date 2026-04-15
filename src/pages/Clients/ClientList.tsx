import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useClients } from '@/hooks/useClients'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'
import { Search } from 'lucide-react'

export default function ClientListPage() {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'active' | 'deleted' | 'suspended' | ''>('')
  const limit = 20

  const { data, isLoading, error } = useClients(page, limit, {
    search: searchQuery || undefined,
    status: statusFilter || undefined,
  } as any)

  const clients = data?.data || []
  const total = data?.total || 0

  const columns: Column<any>[] = [
    {
      header: 'Client Email',
      cell: (client) => (
        <div className="flex flex-col">
          <span className="font-bold text-gray-900">{client.email}</span>
          <span className="text-[10px] text-gray-400 font-mono">{client._id}</span>
        </div>
      ),
    },
    {
      header: 'OAuth Provider',
      cell: (client) => (
        <Badge variant="info" className="capitalize">
          {client.oauthProvider}
        </Badge>
      ),
    },
    {
      header: 'Status',
      cell: (client) => {
        let variant: any = 'default'
        switch (client.status) {
          case 'active': variant = 'success'; break
          case 'suspended': variant = 'danger'; break
          case 'deleted': variant = 'default'; break
        }
        return (
          <Badge variant={variant}>
            {client.status}
          </Badge>
        )
      },
    },
    {
      header: 'Created At',
      cell: (client) => new Date(client.createdAt).toLocaleDateString('en-GB'),
    },
    {
      header: 'Actions',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (client) => (
        <Link
          to={`/dashboard/clients/${client._id}`}
          className="text-blue-500 hover:text-blue-700 font-semibold text-sm"
        >
          View Details
        </Link>
      ),
    },
  ]

  return (
    <div className="p-8">
      <div className="mb-10 flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Client Management</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 ml-1">Search Clients</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by email..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none"
            />
          </div>
        </div>
        <div className="w-full md:w-64">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 ml-1">Status Filter</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as any)
              setPage(1)
            }}
            className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="deleted">Deleted</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={clients}
        isLoading={isLoading}
        error={error ? 'Failed to load client users' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        emptyMessage="No clients found matching your criteria"
      />
    </div>
  )
}
