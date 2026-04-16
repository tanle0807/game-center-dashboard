import { useParams } from 'react-router-dom'
import {
  useClient,
  useDeleteClient,
  useClientSettings,
  useClientSubscriptions,
  useClientInvoices,
  useClientFlashcards,
  useAddSubscription
} from '@/hooks/useClients'
import { useState } from 'react'
import { DetailPageLayout, DetailSection, DetailField, ActionsCard } from '@/components/DetailPageLayout'
import { Badge } from '@/components/Badge'
import { DataTable, Column } from '@/components/DataTable'
import { SubscriptionPeriod } from '@/api/clientUsers'
import { Invoice, Subscription } from '@/api/subscriptions'
import { Flashcard } from '@/api/flashcards'

export default function ClientDetailPage() {
  const { clientId } = useParams()
  const [error, setError] = useState<string>('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showAddSubscription, setShowAddSubscription] = useState(false)
  const [subscriptionStep, setSubscriptionStep] = useState(1)
  const [selectedPeriod, setSelectedPeriod] = useState<SubscriptionPeriod>(SubscriptionPeriod.MONTH)

  const { data: client, isLoading, error: loadError } = useClient(clientId || '')
  const { isPending: isDeleting } = useDeleteClient(clientId || '')
  const { mutate: addSubscription, isPending: isAddingSubscription } = useAddSubscription(clientId || '')

  const { data: settings, isLoading: settingsLoading } = useClientSettings(clientId || '')
  const { data: subscriptions, isLoading: subsLoading } = useClientSubscriptions(clientId || '')
  const { data: invoices, isLoading: invoicesLoading } = useClientInvoices(clientId || '')

  const [flashcardPage, setFlashcardPage] = useState(1)
  const { data: flashcardsData, isLoading: flashcardsLoading } = useClientFlashcards(clientId || '', flashcardPage)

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

  // const handleDelete = () => {
  //   deleteClient(undefined, {
  //     onSuccess: () => navigate('/dashboard/clients'),
  //     onError: (err: any) => {
  //       setError(err.response?.data?.message || 'Failed to delete client')
  //       setShowDeleteConfirm(false)
  //     },
  //   })
  // }

  // const handleSuspend = () => {
  //   suspendClient(undefined, {
  //     onError: (err: any) => setError(err.response?.data?.message || 'Failed to suspend client'),
  //   })
  // }

  // const handleRestore = () => {
  //   restoreClient(undefined, {
  //     onError: (err: any) => setError(err.response?.data?.message || 'Failed to restore client'),
  //   })
  // }

  const handleAddSubscription = () => {
    addSubscription(selectedPeriod, {
      onSuccess: () => {
        setShowAddSubscription(false)
        setSubscriptionStep(1)
      },
      onError: (err: any) => {
        setError(err.response?.data?.message || 'Failed to add subscription')
        setShowAddSubscription(false)
      },
    })
  }

  const statusVariant =
    client.status === 'active' ? 'success' : client.status === 'suspended' ? 'error' : 'default'

  const subscriptionColumns: Column<Subscription>[] = [
    {
      header: 'Plan',
      cell: (item) => (
        <div className="flex flex-col">
          <span className="font-bold">{item.planId?.displayName || 'N/A'}</span>
          <span className="text-[10px] text-gray-400 font-mono">{item._id}</span>
        </div>
      )
    },
    {
      header: 'Price',
      cell: (item) => (
        <span className="font-medium">
          {item.planId?.price?.toLocaleString() || '0'} {item.planId?.currency || 'VND'}
        </span>
      )
    },
    {
      header: 'Status',
      cell: (item) => (
        <Badge variant={item.status === 'active' ? 'success' : 'default'}>
          {item.status}
        </Badge>
      )
    },
    {
      header: 'Period',
      cell: (item) => (
        <div className="flex flex-col text-[11px] space-y-0.5 whitespace-nowrap">
          <div className="flex justify-between gap-2">
            <span className="text-gray-400">Start:</span>
            <span className="font-medium">{new Date(item.currentPeriodStart).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-gray-400">End:</span>
            <span className="font-medium">{new Date(item.currentPeriodEnd).toLocaleDateString()}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Provider',
      cell: (item) => (
        <div className="flex flex-col">
          <span className="capitalize font-medium">{item.provider}</span>
          {item.appleEnvironment && (
            <span className="text-[10px] text-gray-400 italic font-mono">Env: {item.appleEnvironment}</span>
          )}
        </div>
      )
    },
    {
      header: 'Auto-Renew',
      cell: (item) => (
        <Badge variant={!item.cancelAtPeriodEnd ? 'success' : 'warning'}>
          {!item.cancelAtPeriodEnd ? 'Yes' : 'No'}
        </Badge>
      )
    },
    {
      header: 'Created',
      cell: (item) => (
        <span className="text-xs text-gray-500">
          {new Date(item.createdAt).toLocaleDateString()}
        </span>
      )
    },
  ]

  const invoiceColumns: Column<Invoice>[] = [
    { header: 'Amount', cell: (item) => `${item.amount / 100} ${item.currency.toUpperCase()}` },
    {
      header: 'Status',
      cell: (item) => <Badge variant={item.status === 'paid' ? 'success' : 'info'}>{item.status}</Badge>
    },
    { header: 'Created', cell: (item) => new Date(item.createdAt).toLocaleDateString() },
    {
      header: 'Action',
      cell: (item) => (
        <a href={item.invoiceUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
          View Receipt
        </a>
      )
    },
  ]

  const flashcardColumns: Column<Flashcard>[] = [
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
      className: 'w-1/3'
    },
    {
      header: 'Status',
      cell: (item) => (
        <Badge variant={item.status === 'active' ? 'success' : 'default'}>
          {item.status}
        </Badge>
      )
    },
    {
      header: 'Created',
      cell: (item) => (
        <span className="text-xs text-gray-500 whitespace-nowrap">
          {new Date(item.createdAt).toLocaleDateString()}
        </span>
      )
    },
  ]

  return (
    <>
      <DetailPageLayout
        title="Client Details"
        backTo="/dashboard/clients"
        actions={
          <ActionsCard
            footer={<p>Created: {new Date(client.createdAt).toLocaleString()}</p>}
          >
            <button
              onClick={() => {
                setShowAddSubscription(true)
                setSubscriptionStep(1)
              }}
              className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              Add subscription
            </button>
            {/* {client.status === 'active' ? (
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
            </button> */}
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
            <DetailField label="Email">
              <div className="flex items-center gap-3">
                <span>{client.email}</span>
                <Badge variant={(client.subscription || client.stats?.activeSubscription) ? 'premium' : 'default'}>
                  {(client.subscription || client.stats?.activeSubscription) ? 'Premium' : 'Free'}
                </Badge>
              </div>
            </DetailField>
            <div className="grid grid-cols-2 gap-6">
              <DetailField label="Nickname">{`${client.avatarId?.name} ${client.nicknameId?.name}` || 'N/A'}</DetailField>
              <DetailField label="OAuth Provider">
                <span className="capitalize">{client.oauthProvider}</span>
              </DetailField>
            </div>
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

        <DetailSection title="Settings">
          {settings ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <DetailField label="Daily Goal">{settings.dailyGoal} flashcards</DetailField>
                <DetailField label="Vocabulary Goal">{settings.vocabularyGoal} words</DetailField>
                <DetailField label="Language">
                  <Badge variant="info" className="uppercase font-bold">{settings.language}</Badge>
                </DetailField>
                <DetailField label="Timezone">{settings.timezone}</DetailField>
                <DetailField label="Daily Reminder">{settings.dailyReminderTime}</DetailField>
                <DetailField label="Audio Speed">{settings.playbackSpeed}x</DetailField>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-gray-50">
                <DetailField label="Reminders">{settings.reminderEnabled ? 'Enabled' : 'Disabled'}</DetailField>
                <DetailField label="App Sound">{settings.appSoundEnabled ? 'Enabled' : 'Disabled'}</DetailField>
                <DetailField label="Dark Mode">{settings.darkModeEnabled ? 'Enabled' : 'Disabled'}</DetailField>
                <DetailField label="Vibration">{settings.vibrationEnabled ? 'Enabled' : 'Disabled'}</DetailField>
              </div>

              <div className="pt-4 border-t border-gray-50">
                <DetailField label="Interest Topics">
                  <div className="flex flex-wrap gap-2 mt-1">
                    {settings.interestTopics?.length > 0 ? (
                      settings.interestTopics.map((topic, i) => (
                        <Badge key={i} variant="info" className="bg-gray-50">{topic}</Badge>
                      ))
                    ) : (
                      <span className="text-gray-400">No topics selected</span>
                    )}
                  </div>
                </DetailField>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 italic bg-gray-50/50 rounded-xl">
              {settingsLoading ? 'Loading settings...' : 'No settings configuration found'}
            </div>
          )}
        </DetailSection>

        <DetailSection title="Subscriptions">
          <DataTable
            columns={subscriptionColumns}
            data={subscriptions || []}
            isLoading={subsLoading}
            emptyMessage="No subscriptions found"
          />
        </DetailSection>

        <DetailSection title="Invoices">
          <DataTable
            columns={invoiceColumns}
            data={invoices || []}
            isLoading={invoicesLoading}
            emptyMessage="No invoices found"
          />
        </DetailSection>

        <DetailSection title="Flashcards">
          <DataTable
            columns={flashcardColumns}
            data={flashcardsData?.data || []}
            isLoading={flashcardsLoading}
            total={flashcardsData?.total || 0}
            page={flashcardPage}
            onPageChange={setFlashcardPage}
            emptyMessage="No flashcards found"
          />
        </DetailSection>
      </DetailPageLayout>

      {/* Add Subscription Modal */}
      {showAddSubscription && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl transform transition-all">
            {subscriptionStep === 1 ? (
              <>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">New Subscription</h3>
                <p className="text-gray-500 mb-8">Select the membership period for this client.</p>

                <div className="space-y-4 mb-8">
                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPeriod === SubscriptionPeriod.MONTH
                      ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPeriod === SubscriptionPeriod.MONTH ? 'border-blue-600' : 'border-gray-300'
                        }`}>
                        {selectedPeriod === SubscriptionPeriod.MONTH && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">Monthly Plan</p>
                        <p className="text-sm text-gray-500">Billed every month</p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      className="hidden"
                      name="period"
                      value={SubscriptionPeriod.MONTH}
                      checked={selectedPeriod === SubscriptionPeriod.MONTH}
                      onChange={() => setSelectedPeriod(SubscriptionPeriod.MONTH)}
                    />
                  </label>

                  <label
                    className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPeriod === SubscriptionPeriod.YEAR
                      ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPeriod === SubscriptionPeriod.YEAR ? 'border-blue-600' : 'border-gray-300'
                        }`}>
                        {selectedPeriod === SubscriptionPeriod.YEAR && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">Annual Plan</p>
                        <p className="text-sm text-gray-500">Billed every year</p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      className="hidden"
                      name="period"
                      value={SubscriptionPeriod.YEAR}
                      checked={selectedPeriod === SubscriptionPeriod.YEAR}
                      onChange={() => setSelectedPeriod(SubscriptionPeriod.YEAR)}
                    />
                  </label>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setSubscriptionStep(2)}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold transition-all shadow-lg shadow-blue-200"
                  >
                    Next Step
                  </button>
                  <button
                    onClick={() => setShowAddSubscription(false)}
                    className="flex-1 px-6 py-3 border-2 border-gray-100 rounded-xl hover:bg-gray-50 font-bold text-gray-600 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-center text-gray-900 mb-2">Confirm Subscription</h3>
                <p className="text-center text-gray-500 mb-8">
                  You are about to add a <span className="font-bold text-blue-600 capitalize">{selectedPeriod.replace('1', ' ')}</span> subscription to this account.
                </p>
                <div className="bg-gray-50 rounded-xl p-4 mb-8 text-sm text-gray-600 text-center">
                  This will grant access immediately and generate a new invoice.
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleAddSubscription}
                    disabled={isAddingSubscription}
                    className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold disabled:opacity-50 transition-all shadow-lg shadow-blue-200"
                  >
                    {isAddingSubscription ? 'Processing...' : 'Confirm & Activate'}
                  </button>
                  <button
                    onClick={() => setSubscriptionStep(1)}
                    disabled={isAddingSubscription}
                    className="w-full px-6 py-3 border-2 border-gray-100 rounded-xl hover:bg-gray-50 font-bold text-gray-600 transition-all"
                  >
                    Back to Selection
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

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
                // onClick={handleDelete}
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
