import { useState } from 'react'
import { Button } from '@/components/Button'
import { useBroadcastNotification, useSendToUser, useSendToFilter } from '@/hooks/useNotifications'

export default function NotificationsPage() {
  const [tab, setTab] = useState<'broadcast' | 'user' | 'filter'>('broadcast')
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const broadcastMutation = useBroadcastNotification()
  const sendToUserMutation = useSendToUser()
  const sendToFilterMutation = useSendToFilter()

  // Broadcast form
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    body: '',
  })

  // Send to user form
  const [userForm, setUserForm] = useState({
    userId: '',
    title: '',
    body: '',
  })

  // Send to filter form
  const [filterForm, setFilterForm] = useState({
    title: '',
    body: '',
    platform: '' as 'ios' | 'android' | 'web' | '',
    hasActiveSubscription: false,
  })

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await broadcastMutation.mutateAsync({
        title: broadcastForm.title,
        body: broadcastForm.body,
        data: {},
      })
      setSuccessMessage('Notification sent to all users!')
      setBroadcastForm({ title: '', body: '' })
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      console.error('Failed to send notification:', err)
    }
  }

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await sendToUserMutation.mutateAsync({
        userId: userForm.userId,
        title: userForm.title,
        body: userForm.body,
        data: {},
      })
      setSuccessMessage('Notification sent to user!')
      setUserForm({ userId: '', title: '', body: '' })
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      console.error('Failed to send notification:', err)
    }
  }

  const handleFilterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await sendToFilterMutation.mutateAsync({
        title: filterForm.title,
        body: filterForm.body,
        data: {},
        ...(filterForm.platform && { platform: filterForm.platform }),
        ...(filterForm.hasActiveSubscription && { hasActiveSubscription: true }),
      })
      setSuccessMessage('Notification sent to filtered users!')
      setFilterForm({ title: '', body: '', platform: '', hasActiveSubscription: false })
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      console.error('Failed to send notification:', err)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Send Notifications</h1>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {successMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setTab('broadcast')}
          className={`px-4 py-3 font-medium border-b-2 transition-colors ${
            tab === 'broadcast'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Broadcast All
        </button>
        <button
          onClick={() => setTab('user')}
          className={`px-4 py-3 font-medium border-b-2 transition-colors ${
            tab === 'user'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Send to User
        </button>
        <button
          onClick={() => setTab('filter')}
          className={`px-4 py-3 font-medium border-b-2 transition-colors ${
            tab === 'filter'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Send to Filter
        </button>
      </div>

      {/* Broadcast Tab */}
      {tab === 'broadcast' && (
        <form onSubmit={handleBroadcastSubmit} className="max-w-2xl space-y-4 bg-white rounded-lg border border-gray-200 p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input
              type="text"
              value={broadcastForm.title}
              onChange={(e) => setBroadcastForm((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Notification title"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Body *</label>
            <textarea
              value={broadcastForm.body}
              onChange={(e) => setBroadcastForm((prev) => ({ ...prev, body: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Notification message"
              required
            />
          </div>
          <Button type="submit" disabled={broadcastMutation.isPending}>
            {broadcastMutation.isPending ? 'Sending...' : 'Send to All Users'}
          </Button>
        </form>
      )}

      {/* Send to User Tab */}
      {tab === 'user' && (
        <form onSubmit={handleUserSubmit} className="max-w-2xl space-y-4 bg-white rounded-lg border border-gray-200 p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">User ID *</label>
            <input
              type="text"
              value={userForm.userId}
              onChange={(e) => setUserForm((prev) => ({ ...prev, userId: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Recipient user ID"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input
              type="text"
              value={userForm.title}
              onChange={(e) => setUserForm((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Notification title"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Body *</label>
            <textarea
              value={userForm.body}
              onChange={(e) => setUserForm((prev) => ({ ...prev, body: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Notification message"
              required
            />
          </div>
          <Button type="submit" disabled={sendToUserMutation.isPending}>
            {sendToUserMutation.isPending ? 'Sending...' : 'Send to User'}
          </Button>
        </form>
      )}

      {/* Send to Filter Tab */}
      {tab === 'filter' && (
        <form onSubmit={handleFilterSubmit} className="max-w-2xl space-y-4 bg-white rounded-lg border border-gray-200 p-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform (Optional)</label>
            <select
              value={filterForm.platform}
              onChange={(e) => setFilterForm((prev) => ({ ...prev, platform: e.target.value as 'ios' | 'android' | 'web' | '' }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="">All Platforms</option>
              <option value="ios">iOS</option>
              <option value="android">Android</option>
              <option value="web">Web</option>
            </select>
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filterForm.hasActiveSubscription}
                onChange={(e) => setFilterForm((prev) => ({ ...prev, hasActiveSubscription: e.target.checked }))}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">Only users with active subscription</span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
            <input
              type="text"
              value={filterForm.title}
              onChange={(e) => setFilterForm((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Notification title"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Body *</label>
            <textarea
              value={filterForm.body}
              onChange={(e) => setFilterForm((prev) => ({ ...prev, body: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="Notification message"
              required
            />
          </div>
          <Button type="submit" disabled={sendToFilterMutation.isPending}>
            {sendToFilterMutation.isPending ? 'Sending...' : 'Send to Filtered Users'}
          </Button>
        </form>
      )}
    </div>
  )
}
