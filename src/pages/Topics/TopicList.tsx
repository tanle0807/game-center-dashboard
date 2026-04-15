import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2 } from 'lucide-react'
import { Button } from '@/components/Button'
import { useTopics, useDeleteTopic } from '@/hooks/useTopics'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'

export default function TopicListPage() {
  const [page, setPage] = useState(1)
  const [categoryFilter, setCategoryFilter] = useState<'learning' | 'real-life' | ''>('')
  const [statusFilter, setStatusFilter] = useState<'active' | 'draft' | 'archived' | ''>('')
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null)
  const limit = 20

  const { data, isLoading, error } = useTopics(page, limit)
  const deleteTopicMutation = useDeleteTopic()

  const topics = data?.data || []
  const total = data?.total || 0

  // Apply filters (Frontend filtering if not handled by API)
  const filtered = topics.filter((topic) => {
    if (categoryFilter && topic.category !== categoryFilter) return false
    if (statusFilter && topic.status !== statusFilter) return false
    return true
  })

  const handleDelete = async () => {
    if (!deleteConfirm) return
    try {
      await deleteTopicMutation.mutateAsync(deleteConfirm.id)
      setDeleteConfirm(null)
    } catch (err) {
      console.error('Failed to delete topic:', err)
    }
  }

  const columns: Column<any>[] = [
    {
      header: 'Name',
      accessorKey: 'name',
      className: 'font-bold text-gray-900',
    },
    {
      header: 'Category',
      cell: (topic) => (
        <Badge variant="info">
          {topic.category}
        </Badge>
      ),
    },
    {
      header: 'Status',
      cell: (topic) => (
        <Badge
          variant={
            topic.status === 'active'
              ? 'success'
              : topic.status === 'draft'
                ? 'warning'
                : 'default'
          }
        >
          {topic.status}
        </Badge>
      ),
    },
    {
      header: 'Priority',
      accessorKey: 'priority',
    },
    {
      header: 'Created',
      cell: (topic) => new Date(topic.createdAt).toLocaleDateString('en-GB'),
    },
    {
      header: 'Actions',
      headerClassName: 'text-center',
      className: 'text-center space-x-3',
      cell: (topic) => (
        <>
          <Link
            to={`/dashboard/topics/${topic._id}/edit`}
            className="text-blue-500 hover:text-blue-700 font-medium"
          >
            Edit
          </Link>
          <button
            onClick={() => setDeleteConfirm({ id: topic._id, name: topic.name })}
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
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Topics Management</h1>
        <Link to="/dashboard/topics/create">
          <Button>
            <Plus size={16} className="mr-2" />
            Create Topic
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-8 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Category</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'learning' | 'real-life' | '')}
            className="px-3 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            <option value="learning">Learning</option>
            <option value="real-life">Real-life</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'active' | 'draft' | 'archived' | '')}
            className="px-3 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        error={error ? 'Failed to load topics' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        emptyMessage="No topics found"
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Topic?</h3>
            <p className="text-gray-500 mb-8">
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" className="border-gray-200" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteTopicMutation.isPending}
              >
                {deleteTopicMutation.isPending ? 'Deleting...' : 'Delete Topic'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
