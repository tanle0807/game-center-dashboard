import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useUser, useDeleteUser } from '@/hooks/useUsers'
import { DetailPageLayout, DetailSection, DetailField, ActionsCard } from '@/components/DetailPageLayout'
import { Badge } from '@/components/Badge'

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

  if (!userId) return <div className="p-8 text-red-600">Invalid user ID</div>

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error loading user details
        </div>
      </div>
    )
  }

  if (isLoading || !user) return <div className="p-8 text-center">Loading user details…</div>

  const roleVariant =
    user.role === 'admin' ? 'error' : user.role === 'agent' ? 'info' : 'success'

  return (
    <>
      <DetailPageLayout
        title={user.username}
        backTo="/dashboard/users"
        headerExtra={<Badge variant={roleVariant}>{user.role}</Badge>}
        actions={
          <ActionsCard
            footer={
              <>
                <p>Created: {new Date(user.createdAt).toLocaleString()}</p>
                {user.updatedAt && <p>Updated: {new Date(user.updatedAt).toLocaleString()}</p>}
              </>
            }
          >
            <button
              onClick={() => navigate(`/dashboard/users/${userId}/edit`)}
              className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              Edit User
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
            >
              Delete User
            </button>
          </ActionsCard>
        }
      >
        <DetailSection title="User Information">
          <div className="grid grid-cols-2 gap-6">
            <DetailField label="User ID">
              <span className="font-mono text-sm">{user._id || user.id}</span>
            </DetailField>
            <DetailField label="Username">{user.username}</DetailField>
            <DetailField label="Email">{user.email}</DetailField>
            <DetailField label="Role">
              <Badge variant={roleVariant}>{user.role}</Badge>
            </DetailField>
            {user.name && <DetailField label="Name">{user.name}</DetailField>}
            {user.phoneNumber && (
              <DetailField label="Phone">
                {user.phoneCode} {user.phoneNumber}
              </DetailField>
            )}
          </div>
        </DetailSection>

        {user.remark && (
          <DetailSection title="Remark">
            <p className="text-gray-700">{user.remark}</p>
          </DetailSection>
        )}

        {user.permissions && user.permissions.length > 0 && (
          <DetailSection title="Permissions">
            <div className="flex flex-wrap gap-2">
              {user.permissions.map((perm) => (
                <Badge key={perm} variant="default">
                  {perm}
                </Badge>
              ))}
            </div>
          </DetailSection>
        )}
      </DetailPageLayout>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Delete User</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete user <strong>{user.username}</strong>? This action
              cannot be undone.
            </p>
            <div className="flex gap-3">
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
                {deleteUser.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
