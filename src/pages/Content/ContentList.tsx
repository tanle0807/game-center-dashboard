import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/Button'
import { useContents, useDeleteContent } from '@/hooks/useContent'
import { Content } from '@/api'

export default function ContentListPage() {
  const [page, setPage] = useState(1)
  const limit = 20

  const { data, isLoading, error } = useContents(page, limit)
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null)
  const deleteContentMutation = useDeleteContent()

  const contents = data?.data || []
  const total = data?.total || 0
  const totalPages = Math.ceil(total / limit)

  const handleDelete = async () => {
    if (!deleteConfirm) return
    try {
      await deleteContentMutation.mutateAsync(deleteConfirm.id)
      setDeleteConfirm(null)
    } catch (err) {
      console.error('Failed to delete content:', err)
    }
  }

  if (isLoading) return <div className="text-center py-8">Loading...</div>
  if (error) return <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">Failed to load content</div>

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Content Management</h1>
        <Link to="/dashboard/content/create">
          <Button>
            <Plus size={16} className="mr-2" />
            Create Content
          </Button>
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Title</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Type</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Content Preview</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Created</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {contents.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No content found
                </td>
              </tr>
            ) : (
              contents.map((content: Content) => (
                <tr key={content._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-3 text-sm font-medium text-gray-900">{content.title}</td>
                  <td className="px-6 py-3 text-sm">
                    <span className="px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800">
                      {content.type === 'terms-of-service' ? 'Terms of Service' : 'Privacy Policy'}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600 max-w-xs truncate">
                    {content.content.substring(0, 100)}...
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-700">
                    {new Date(content.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3 text-center">
                    <Link to={`/dashboard/content/${content._id}/edit`}>
                      <button className="text-blue-600 hover:text-blue-800 mr-3 inline-block">
                        <Edit2 size={16} />
                      </button>
                    </Link>
                    <button
                      onClick={() => setDeleteConfirm({ id: content._id, title: content.title })}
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
            Page {page} of {totalPages} • Total {total} content items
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
            <h3 className="text-lg font-bold mb-2">Delete Content?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{deleteConfirm.title}</strong>?
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={deleteContentMutation.isPending}
              >
                {deleteContentMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
