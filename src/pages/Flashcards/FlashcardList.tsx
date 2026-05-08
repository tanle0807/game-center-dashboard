import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFlashcards, useDeleteFlashcards } from '@/hooks/useFlashcards'
import { useClients } from '@/hooks/useClients'
import { AlertTriangle, Trash2 } from 'lucide-react'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'
import { Flashcard } from '@/api/flashcards'

export default function FlashcardListPage() {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [clientEmailSearch, setClientEmailSearch] = useState('')
  const [clientIdFilter, setClientIdFilter] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showConfirm, setShowConfirm] = useState(false)
  const limit = 50
  const navigate = useNavigate()

  const { mutate: deleteFlashcards, isPending: isDeleting } = useDeleteFlashcards()

  const { data: clientsData } = useClients(1, 20, {
    search: clientEmailSearch || undefined,
  })
  const clientOptions = clientsData?.data || []

  const { data, isLoading, error } = useFlashcards(page, limit, {
    search: searchQuery || undefined,
    status: (statusFilter as any) || undefined,
    userId: clientIdFilter || undefined,
  })

  const flashcards = data?.data || []
  const total = data?.total || 0

  const allSelected = flashcards.length > 0 && selectedIds.size === flashcards.length

  const columns: Column<Flashcard>[] = [
    {
      header: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={(e) => {
            e.stopPropagation()
            setSelectedIds(e.target.checked ? new Set(flashcards.map(f => f._id)) : new Set())
          }}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 cursor-pointer"
        />
      ),
      cell: (item) => (
        <input
          type="checkbox"
          checked={selectedIds.has(item._id)}
          onChange={(e) => {
            e.stopPropagation()
            setSelectedIds(prev => {
              const next = new Set(prev)
              e.target.checked ? next.add(item._id) : next.delete(item._id)
              return next
            })
          }}
          onClick={(e) => e.stopPropagation()}
          className="w-4 h-4 rounded border-gray-300 text-blue-600 cursor-pointer"
        />
      ),
      className: 'w-10',
      headerClassName: 'w-10',
    },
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
        {selectedIds.size > 0 && (
          <button
            onClick={() => setShowConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete {selectedIds.size} selected
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Search</label>
            <input
              type="text"
              placeholder="Search by word..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
                setSelectedIds(new Set())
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
                setSelectedIds(new Set())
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
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Client</label>
            <input
              type="text"
              placeholder="Search client by email..."
              value={clientEmailSearch}
              onChange={(e) => {
                setClientEmailSearch(e.target.value)
                setClientIdFilter('')
                setPage(1)
                setSelectedIds(new Set())
              }}
              className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 mb-2"
            />
            <select
              value={clientIdFilter}
              onChange={(e) => {
                setClientIdFilter(e.target.value)
                setPage(1)
                setSelectedIds(new Set())
              }}
              className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- All Clients --</option>
              {clientOptions.map((client: any) => (
                <option key={client._id} value={client._id}>
                  {client.email}
                </option>
              ))}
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
        onPageChange={(p) => {
          setPage(p)
          setSelectedIds(new Set())
        }}
        onRowClick={(card) => navigate(`/dashboard/flashcards/${card._id}`)}
        emptyMessage="No flashcards found"
      />

      {/* Confirmation toast */}
      {showConfirm && (
        <div className="fixed bottom-6 right-6 z-50 bg-white rounded-xl shadow-xl border border-gray-200 p-5 w-80">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <Trash2 className="w-4 h-4 text-red-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">Xác nhận xóa</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Bạn có chắc muốn xóa {selectedIds.size} flashcard đã chọn?
              </p>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setShowConfirm(false)}
              disabled={isDeleting}
              className="px-3 py-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              onClick={() => {
                deleteFlashcards(Array.from(selectedIds), {
                  onSuccess: () => {
                    setSelectedIds(new Set())
                    setShowConfirm(false)
                  },
                })
              }}
              disabled={isDeleting}
              className="px-3 py-1.5 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-60"
            >
              {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
