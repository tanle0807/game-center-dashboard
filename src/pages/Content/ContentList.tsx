import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/Button'
import { useContents, useDeleteContent } from '@/hooks/useContent'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'

export default function ContentListPage() {
  const [page, setPage] = useState(1)
  const limit = 20

  const { data, isLoading, error } = useContents(page, limit)
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null)
  const deleteContentMutation = useDeleteContent()

  const contents = data?.data || []
  const total = data?.total || 0

  const handleDelete = async () => {
    if (!deleteConfirm) return
    try {
      await deleteContentMutation.mutateAsync(deleteConfirm.id)
      setDeleteConfirm(null)
    } catch (err) {
      console.error('Failed to delete content:', err)
    }
  }

  const columns: Column<any>[] = [
    {
      header: 'Title',
      accessorKey: 'title',
      className: 'font-bold text-gray-900',
    },
    {
      header: 'Type',
      cell: (content) => (
        <Badge variant="info">
          {content.type === 'terms-of-service' ? 'Terms of Service' : 'Privacy Policy'}
        </Badge>
      ),
    },
    {
      header: 'Content Preview',
      cell: (content) => (
        <div className="max-w-xs truncate text-gray-500">
          {content.content.substring(0, 100)}...
        </div>
      ),
    },
    {
      header: 'Created',
      cell: (content) => new Date(content.createdAt).toLocaleDateString('en-GB'),
    },
    {
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center space-x-3',
      cell: (content) => (
        <>
          <Link
            to={`/dashboard/content/${content._id}/edit`}
            className="text-blue-500 hover:text-blue-700 font-medium"
          >
            Edit
          </Link>
          <button
            onClick={() => setDeleteConfirm({ id: content._id, title: content.title })}
            className="text-red-500 hover:text-red-700 font-medium"
          >
            Delete
          </button>
        </>
      ),
    },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Content Management</h1>
        <Link to="/dashboard/content/create">
          <Button>
            <Plus size={16} className="mr-2" />
            Create Content
          </Button>
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={contents}
        isLoading={isLoading}
        error={error ? 'Failed to load content' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        emptyMessage="No content items found"
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Content?</h3>
            <p className="text-gray-500 mb-8">
              Are you sure you want to delete <strong>{deleteConfirm.title}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" className="border-gray-200" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteContentMutation.isPending}
              >
                {deleteContentMutation.isPending ? 'Deleting...' : 'Delete Content'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
