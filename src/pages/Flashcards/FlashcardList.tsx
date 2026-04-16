import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFlashcards } from '@/hooks/useFlashcards'
import { AlertTriangle } from 'lucide-react'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'

import { Flashcard } from '@/api/clientUsers'

export default function FlashcardListPage() {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const limit = 20
  const navigate = useNavigate()

  const { data, isLoading, error } = useFlashcards(page, limit, {
    search: searchQuery || undefined,
    status: (statusFilter as any) || undefined,
  })

  const flashcards = data?.data || []
  const total = data?.total || 0

  const columns: Column<Flashcard>[] = [
    {
      header: 'Word',
      cell: (item) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-900">{item.word}</span>
            <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded font-medium uppercase">{item.wordType}</span>
          </div>
          <span className="text-[11px] text-gray-400 font-serif italic">{item.pronunciation}</span>
        </div>
      )
    },
    { 
      header: 'Translation', 
      cell: (item) => <span className="font-medium text-blue-600">{item.wordTranslation}</span> 
    },
    { 
      header: 'Meaning', 
      cell: (item) => (
        <div className="flex flex-col max-w-sm">
          <p className="text-xs text-gray-600 line-clamp-2">{item.meaning}</p>
          <p className="text-[10px] text-gray-400 line-clamp-1 italic">{item.meaningTranslation}</p>
        </div>
      ),
      className: 'w-1/4'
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
      cell: (card) => (
        <span className="text-xs text-gray-500 whitespace-nowrap">
          {new Date(card.createdAt).toLocaleDateString('en-GB')}
        </span>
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
        onRowClick={(card) => navigate(`/dashboard/flashcards/${card._id}`)}
        emptyMessage="No flashcards found"
      />
    </div>
  )
}
