import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/Button'
import { useTopics, useDeleteTopic } from '@/hooks/useTopics'
import { cn } from '@/lib/utils'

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
  const totalPages = Math.ceil(total / limit)

  // Apply filters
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

  if (isLoading) return <div className="text-center py-8">Loading...</div>
  if (error) return <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">Failed to load topics</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Topics Management</h1>
        <Link to="/dashboard/topics/create">
          <Button>
            <Plus size={16} className="mr-2" />
            Create Topic
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'learning' | 'real-life' | '')}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="">All Categories</option>
            <option value="learning">Learning</option>
            <option value="real-life">Real-life</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'active' | 'draft' | 'archived' | '')}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Category</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Priority</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Created</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  No topics found
                </td>
              </tr>
            ) : (
              filtered.map((topic) => (
                <tr key={topic._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-3 text-sm font-medium text-gray-900">{topic.name}</td>
                  <td className="px-6 py-3 text-sm">
                    <span className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      {topic.category}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm">
                    <span
                      className={cn(
                        'px-2 py-1 rounded text-xs font-medium',
                        topic.status === 'active' && 'bg-green-100 text-green-800',
                        topic.status === 'draft' && 'bg-yellow-100 text-yellow-800',
                        topic.status === 'archived' && 'bg-gray-100 text-gray-800'
                      )}
                    >
                      {topic.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-700">{topic.priority}</td>
                  <td className="px-6 py-3 text-sm text-gray-700">
                    {new Date(topic.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3 text-center">
                    <Link to={`/dashboard/topics/${topic._id}/edit`}>
                      <button className="text-blue-600 hover:text-blue-800 mr-3 inline-block">
                        <Edit2 size={16} />
                      </button>
                    </Link>
                    <button
                      onClick={() => setDeleteConfirm({ id: topic._id, name: topic.name })}
                      className="text-red-600 hover:text-red-800 inline-block"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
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
            Page {page} of {totalPages} • Total {total} topics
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

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold mb-2">Delete Topic?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>?
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={deleteTopicMutation.isPending}
              >
                {deleteTopicMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
