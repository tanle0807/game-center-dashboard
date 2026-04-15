import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useUser, useDeleteUser } from '@/hooks/useUsers'
import { Button } from '@/components/Button'
import { ArrowLeft } from 'lucide-react'

export default function UserDetailPage() {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const { data: user, isLoading, error } = useUser(userId || '')
  const deleteUser = useDeleteUser(userId || '')

  const handleDelete = async () => {
    if (!userId) return
    try {
      await deleteUser.mutateAsync()
      navigate('/dashboard/users')
    } catch (err) {
      console.error('Failed to delete user:', err)
    }
  }

  if (!userId) {
    return <div className="p-8 text-red-600">Invalid user ID</div>
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error loading user details
        </div>
      </div>
    )
  }

  if (isLoading || !user) {
    return <div className="p-8 text-center">Loading user details...</div>
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/users')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            title="Back to list"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">{user.username}</h1>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* User Info */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-500">User ID</label>
            <p className="text-lg text-gray-900">{user._id || user.id}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Username</label>
            <p className="text-lg text-gray-900">{user.username}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Email</label>
            <p className="text-lg text-gray-900">{user.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Role</label>
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                user.role === 'admin'
                  ? 'bg-red-100 text-red-800'
                  : user.role === 'agent'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-green-100 text-green-800'
              }`}
            >
              {user.role}
            </span>
          </div>
          {user.name && (
            <div>
              <label className="text-sm font-medium text-gray-500">Name</label>
              <p className="text-lg text-gray-900">{user.name}</p>
            </div>
          )}
          {user.phoneNumber && (
            <div>
              <label className="text-sm font-medium text-gray-500">Phone</label>
              <p className="text-lg text-gray-900">
                {user.phoneCode} {user.phoneNumber}
              </p>
            </div>
          )}
        </div>

        {user.remark && (
          <div className="border-t pt-6">
            <label className="text-sm font-medium text-gray-500">Remark</label>
            <p className="text-gray-900 mt-2">{user.remark}</p>
          </div>
        )}

        {user.permissions && user.permissions.length > 0 && (
          <div className="border-t pt-6">
            <label className="text-sm font-medium text-gray-500 block mb-3">Permissions</label>
            <div className="flex flex-wrap gap-2">
              {user.permissions.map((perm) => (
                <span
                  key={perm}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800"
                >
                  {perm}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="border-t pt-6 text-sm text-gray-500">
          <p>Created at: {new Date(user.createdAt).toLocaleString()}</p>
          {user.updatedAt && <p>Updated at: {new Date(user.updatedAt).toLocaleString()}</p>}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex gap-4">
        <Button
          onClick={() => navigate(`/dashboard/users/${userId}/edit`)}
          variant="default"
          className="flex-1"
        >
          Edit User
        </Button>
        <Button
          onClick={() => setShowDeleteConfirm(true)}
          variant="destructive"
          className="flex-1"
        >
          Delete User
        </Button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Delete User</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete user <strong>{user.username}</strong>? This action
              cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteUser.isPending}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {deleteUser.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
