import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFlashcards } from '@/hooks/useFlashcards'
import { AlertTriangle } from 'lucide-react'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'

export default function FlashcardListPage() {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const limit = 20

  const { data, isLoading, error } = useFlashcards(page, limit, {
    search: searchQuery || undefined,
    status: (statusFilter as any) || undefined,
  })

  const flashcards = data?.data || []
  const total = data?.total || 0

  const columns: Column<any>[] = [
    {
      header: 'Word',
      accessorKey: 'word',
      className: 'font-bold text-gray-900',
    },
    {
      header: 'Status',
      cell: (card) => {
        let variant: any = 'default'
        switch (card.status) {
          case 'active': variant = 'success'; break
          case 'in_progress': variant = 'info'; break
          case 'error': variant = 'danger'; break
          case 'archived': variant = 'warning'; break
          case 'is_existed': variant = 'warning'; break
          case 'deleted': variant = 'default'; break
        }
        return (
          <Badge variant={variant}>
            {card.status.replace('_', ' ')}
          </Badge>
        )
      },
    },
    {
      header: 'Reported',
      cell: (card) => (
        card.isReported ? (
          <Badge variant="danger" className="gap-1">
            <AlertTriangle className="w-3 h-3" />
            Reported
          </Badge>
        ) : '-'
      ),
    },
    {
      header: 'Created At',
      cell: (card) => new Date(card.createdAt).toLocaleDateString('en-GB'),
    },
    {
      header: 'Actions',
      headerClassName: 'text-right',
      className: 'text-right',
      cell: (card) => (
        <Link
          to={`/dashboard/flashcards/${card._id}`}
          className="text-blue-500 hover:text-blue-700 font-medium"
        >
          View Details
        </Link>
      ),
    },
  ]

  return (
    <div className="p-8">
      <div className="mb-10 flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Flashcards Management</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Search</label>
            <input
              type="text"
              placeholder="Search by word..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="in_progress">In Progress</option>
              <option value="error">Error</option>
              <option value="is_existed">Existed</option>
              <option value="archived">Archived</option>
              <option value="deleted">Deleted</option>
            </select>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={flashcards}
        isLoading={isLoading}
        error={error ? 'Error loading flashcards' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        emptyMessage="No flashcards found"
      />
    </div>
  )
}
