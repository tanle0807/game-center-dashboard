import { useParams, useNavigate } from 'react-router-dom'
import { useClient, useDeleteClient, useSuspendClient, useRestoreClient } from '@/hooks/useClients'
import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'

export default function ClientDetailPage() {
  const { clientId } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState<string>('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const { data: client, isLoading, error: loadError } = useClient(clientId || '')
  const { mutate: deleteClient, isPending: isDeleting } = useDeleteClient(clientId || '')
  const { mutate: suspendClient, isPending: isSuspending } = useSuspendClient(clientId || '')
  const { mutate: restoreClient, isPending: isRestoring } = useRestoreClient(clientId || '')

  if (loadError) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error loading client
        </div>
      </div>
    )
  }

  if (isLoading) {
    return <div className="p-8 text-center">Loading client details...</div>
  }

  if (!client) {
    return <div className="p-8 text-center">Client not found</div>
  }

  const handleDelete = () => {
    deleteClient(undefined, {
      onSuccess: () => {
        navigate('/dashboard/clients')
      },
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to delete client')
        setShowDeleteConfirm(false)
      },
    })
  }

  const handleSuspend = () => {
    suspendClient(undefined, {
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to suspend client')
      },
    })
  }

  const handleRestore = () => {
    restoreClient(undefined, {
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to restore client')
      },
    })
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/clients')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            title="Back to list"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Client Details</h1>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Account Information</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Email</label>
                <p className="text-gray-900 mt-1">{client.email}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">OAuth Provider</label>
                <p className="text-gray-900 mt-1 capitalize">{client.oauthProvider}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700">Status</label>
                  <p className="mt-1">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        client.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : client.status === 'suspended'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {client.status}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">Preview User</label>
                  <p className="text-gray-900 mt-1">{client.isPreview ? 'Yes' : 'No'}</p>
                </div>
              </div>
              {client.stats && (
                <>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <label className="text-sm font-semibold text-gray-700">
                        Total Flashcards
                      </label>
                      <p className="text-gray-900 mt-1">{client.stats.totalFlashcards}</p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-700">
                        Active Subscription
                      </label>
                      <p className="text-gray-900 mt-1">
                        {client.stats.activeSubscription ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold text-lg mb-4">Actions</h3>
            <div className="space-y-3">
              {client.status === 'active' ? (
                <button
                  onClick={handleSuspend}
                  disabled={isSuspending}
                  className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 font-medium disabled:opacity-50"
                >
                  {isSuspending ? 'Suspending...' : 'Suspend'}
                </button>
              ) : (
                <button
                  onClick={handleRestore}
                  disabled={isRestoring}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium disabled:opacity-50"
                >
                  {isRestoring ? 'Restoring...' : 'Restore'}
                </button>
              )}
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
              >
                Delete
              </button>
            </div>

            {/* Dates */}
            <div className="mt-6 pt-6 border-t space-y-2 text-sm text-gray-600">
              <p>Created: {new Date(client.createdAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 max-w-sm">
            <h3 className="text-lg font-semibold mb-4">Delete Client</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this client user? This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
