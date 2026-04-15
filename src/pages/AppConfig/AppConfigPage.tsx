import { useState, useEffect } from 'react'
import { Button } from '@/components/Button'
import { useAppConfig, useUpdateAppConfig } from '@/hooks/useAppConfig'
import { UpdateAppConfigRequest } from '@/api'
import { Settings, Smartphone, Rocket, Info, CheckCircle2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function AppConfigPage() {
  const { data: currentConfig, isLoading } = useAppConfig()
  const updateMutation = useUpdateAppConfig()

  const [formData, setFormData] = useState<UpdateAppConfigRequest>({})
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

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

  const isDirty = currentConfig ? (
    formData.minVersion !== currentConfig.minVersion ||
    formData.latestVersion !== currentConfig.latestVersion ||
    formData.forceUpdate !== (currentConfig.forceUpdate || false) ||
    formData.updateMessage !== currentConfig.updateMessage ||
    formData.iosUrl !== currentConfig.iosUrl ||
    formData.androidUrl !== currentConfig.androidUrl ||
    formData.reviewVersion !== currentConfig.reviewVersion
  ) : false

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      await updateMutation.mutateAsync(formData)
      setSuccessMessage('Global configuration updated successfully')
      setTimeout(() => setSuccessMessage(null), 4000)
    } catch (err) {
      setErrorMessage((err as Error)?.message || 'Internal server error occurred')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full" />
          <p className="text-gray-500 font-medium">Fetching global configuration...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Unsaved Changes Notification */}
      {isDirty && (
        <div className="flex items-center justify-between bg-[#F0F7FF] border border-[#E1EFFE] px-8 py-6 rounded-[2rem] animate-in fade-in slide-in-from-top-4 shadow-sm font-sans mb-4">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <p className="text-[#1E40AF] font-bold text-base">
              You have unsaved changes. Don't forget to save!
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={updateMutation.isPending}
            className="text-black font-extrabold text-base hover:opacity-70 transition-opacity"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes Now'}
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 text-blue-600 mb-1">
          <Settings className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-widest">System Core</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">App Configuration</h1>
        <p className="text-gray-500 font-medium">Manage deployment versions, store links, and force update policies.</p>
      </div>

      <div className="space-y-8">
        {successMessage && (
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 text-emerald-700 px-6 py-4 rounded-2xl shadow-sm animate-in fade-in slide-in-from-top-4">
            <CheckCircle2 className="w-5 h-5" />
            <p className="font-bold text-sm">{successMessage}</p>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center gap-3 bg-rose-50 border border-rose-100 text-rose-700 px-6 py-4 rounded-2xl shadow-sm animate-in fade-in slide-in-from-top-4">
            <AlertCircle className="w-5 h-5" />
            <p className="font-bold text-sm">{errorMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 lg:p-14 space-y-16">
          {/* Versioning Section */}
          <div className="space-y-10">
            <div className="flex items-center gap-3 border-b border-gray-50 pb-6">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                <Rocket className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Release Management</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Minimum App Version</label>
                <input
                  type="text"
                  name="minVersion"
                  value={formData.minVersion || ''}
                  onChange={handleChange}
                  className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  placeholder="e.g. 1.0.0"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Latest App Version</label>
                <input
                  type="text"
                  name="latestVersion"
                  value={formData.latestVersion || ''}
                  onChange={handleChange}
                  className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  placeholder="e.g. 1.1.5"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 text-indigo-600">Current Review Version</label>
                <input
                  type="text"
                  name="reviewVersion"
                  value={formData.reviewVersion || ''}
                  onChange={handleChange}
                  className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  placeholder="e.g. 1.1.0"
                />
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-2 ml-1">Prevents prompts for users on this version</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-6 bg-rose-50/30 rounded-3xl border border-rose-100/50">
              <div className="flex-1">
                <h4 className="text-sm font-bold text-gray-900 mb-1">Enforce Mandatory Update</h4>
                <p className="text-xs text-gray-500 font-medium">Blocking interaction until update is performed.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="forceUpdate"
                  checked={formData.forceUpdate || false}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-14 h-8 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-rose-500"></div>
              </label>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">User-Facing Announcement</label>
              <textarea
                name="updateMessage"
                value={formData.updateMessage || ''}
                onChange={handleChange}
                rows={4}
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none resize-none"
                placeholder="Tell users why they should update..."
              />
            </div>
          </div>

          {/* Distribution Section */}
          <div className="space-y-10">
            <div className="flex items-center gap-3 border-b border-gray-50 pb-6">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                <Smartphone className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Store Endpoints</h2>
            </div>

            <div className="space-y-8">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 text-blue-600">Apple App Store URL</label>
                <input
                  type="url"
                  name="iosUrl"
                  value={formData.iosUrl || ''}
                  onChange={handleChange}
                  className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  placeholder="https://apps.apple.com/..."
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1 text-emerald-600">Google Play Store URL</label>
                <input
                  type="url"
                  name="androidUrl"
                  value={formData.androidUrl || ''}
                  onChange={handleChange}
                  className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                  placeholder="https://play.google.com/..."
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
