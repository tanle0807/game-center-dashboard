import { useParams, useNavigate } from 'react-router-dom'
import { useClient, useDeleteClient, useSuspendClient, useRestoreClient } from '@/hooks/useClients'
import { useState } from 'react'
import { DetailPageLayout, DetailSection, DetailField, ActionsCard } from '@/components/DetailPageLayout'
import { Badge } from '@/components/Badge'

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
      onSuccess: () => navigate('/dashboard/clients'),
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to delete client')
        setShowDeleteConfirm(false)
      },
    })
  }

  const handleSuspend = () => {
    suspendClient(undefined, {
      onError: (err: any) => setError(err.response?.data?.message || 'Failed to suspend client'),
    })
  }

  const handleRestore = () => {
    restoreClient(undefined, {
      onError: (err: any) => setError(err.response?.data?.message || 'Failed to restore client'),
    })
  }

  const statusVariant =
    client.status === 'active' ? 'success' : client.status === 'suspended' ? 'error' : 'default'

  return (
    <>
      <DetailPageLayout
        title="Client Details"
        backTo="/dashboard/clients"
        headerExtra={<Badge variant={statusVariant}>{client.status}</Badge>}
        actions={
          <ActionsCard
            footer={<p>Created: {new Date(client.createdAt).toLocaleString()}</p>}
          >
            {client.status === 'active' ? (
              <button
                onClick={handleSuspend}
                disabled={isSuspending}
                className="w-full px-4 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
              >
                {isSuspending ? 'Suspending…' : 'Suspend'}
              </button>
            ) : (
              <button
                onClick={handleRestore}
                disabled={isRestoring}
                className="w-full px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
              >
                {isRestoring ? 'Restoring…' : 'Restore'}
              </button>
            )}
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
            >
              Delete
            </button>
          </ActionsCard>
        }
      >
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <DetailSection title="Account Information">
          <div className="space-y-5">
            <DetailField label="Email">{client.email}</DetailField>
            <DetailField label="OAuth Provider">
              <span className="capitalize">{client.oauthProvider}</span>
            </DetailField>
            <div className="grid grid-cols-2 gap-6">
              <DetailField label="Status">
                <Badge variant={statusVariant}>{client.status}</Badge>
              </DetailField>
              <DetailField label="Preview User">{client.isPreview ? 'Yes' : 'No'}</DetailField>
            </div>

            {client.stats && (
              <div className="grid grid-cols-2 gap-6 pt-4 border-t">
                <DetailField label="Total Flashcards">{client.stats.totalFlashcards}</DetailField>
                <DetailField label="Active Subscription">
                  {client.stats.activeSubscription ? 'Yes' : 'No'}
                </DetailField>
              </div>
            )}
          </div>
        </DetailSection>
      </DetailPageLayout>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Delete Client</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this client user? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50"
              >
                {isDeleting ? 'Deleting…' : 'Delete'}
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
    </>
  )
}
