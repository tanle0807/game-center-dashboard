import { useState, useEffect } from 'react'
import { Button } from '@/components/Button'
import { useAppConfig, useUpdateAppConfig } from '@/hooks/useAppConfig'
import { UpdateAppConfigRequest } from '@/api'

export default function AppConfigPage() {
  const { data: currentConfig, isLoading } = useAppConfig()
  const updateMutation = useUpdateAppConfig()

  const [formData, setFormData] = useState<UpdateAppConfigRequest>({})
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (currentConfig) {
      setFormData({
        minVersion: currentConfig.minVersion,
        latestVersion: currentConfig.latestVersion,
        forceUpdate: currentConfig.forceUpdate,
        updateMessage: currentConfig.updateMessage,
        iosUrl: currentConfig.iosUrl,
        androidUrl: currentConfig.androidUrl,
        reviewVersion: currentConfig.reviewVersion,
      })
    }
  }, [currentConfig])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMessage(null)

    try {
      await updateMutation.mutateAsync(formData)
      setSuccessMessage('App configuration updated successfully!')
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      setError((err as Error)?.message || 'Failed to update configuration')
    }
  }

  if (isLoading) return <div className="text-center py-8">Loading configuration...</div>

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">App Configuration</h1>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg border border-gray-200 p-6">
        {/* Version Section */}
        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-lg font-semibold mb-4">Version Management</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Version</label>
              <input
                type="text"
                name="minVersion"
                value={formData.minVersion || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="e.g., 1.0.0"
              />
              <p className="text-xs text-gray-500 mt-1">Users with lower versions will be forced to update</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Latest Version</label>
              <input
                type="text"
                name="latestVersion"
                value={formData.latestVersion || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="e.g., 1.2.0"
              />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="forceUpdate"
                  checked={formData.forceUpdate || false}
                  onChange={handleChange}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-gray-700">Force Update</span>
              </label>
              <p className="text-xs text-gray-500 mt-1">If enabled, users must update before using the app</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Update Message</label>
              <textarea
                name="updateMessage"
                value={formData.updateMessage || ''}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Message shown to users when update is available"
              />
            </div>
          </div>
        </div>

        {/* Store URLs Section */}
        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-lg font-semibold mb-4">App Store URLs</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">iOS App URL</label>
              <input
                type="url"
                name="iosUrl"
                value={formData.iosUrl || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="https://apps.apple.com/..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Android App URL</label>
              <input
                type="url"
                name="androidUrl"
                value={formData.androidUrl || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="https://play.google.com/..."
              />
            </div>
          </div>
        </div>

        {/* Review Section */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Review</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Review Version</label>
            <input
              type="text"
              name="reviewVersion"
              value={formData.reviewVersion || ''}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              placeholder="e.g., 1.1.0"
            />
            <p className="text-xs text-gray-500 mt-1">Version that prompted user reviews</p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Saving...' : 'Save Configuration'}
          </Button>
        </div>
      </form>
    </div>
  )
}
