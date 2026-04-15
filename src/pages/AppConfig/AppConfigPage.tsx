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
    <div className="p-6 w-full space-y-6">
      {/* Unsaved Changes Notification */}
      {isDirty && (
        <div className="flex items-center justify-between bg-[#F0F7FF] border border-[#E1EFFE] px-6 py-4 rounded-2xl animate-in fade-in slide-in-from-top-4 shadow-sm font-sans">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <p className="text-[#1E40AF] font-bold text-sm">
              You have unsaved changes. Don't forget to save!
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={updateMutation.isPending}
            className="text-black font-extrabold text-sm hover:opacity-70 transition-opacity"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes Now'}
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-blue-600">
            <Settings className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">System Core</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">App Configuration</h1>
          <p className="text-sm text-gray-500 font-medium">Manage deployment versions, store links, and force update policies.</p>
        </div>

        <div className="flex items-center gap-3">
          {successMessage && (
            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-xs font-bold animate-in fade-in slide-in-from-right-4">
              <CheckCircle2 className="w-4 h-4" />
              <span>{successMessage}</span>
            </div>
          )}
          {errorMessage && (
            <div className="flex items-center gap-2 bg-rose-50 text-rose-700 px-4 py-2 rounded-xl text-xs font-bold animate-in fade-in slide-in-from-right-4">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 lg:p-8">
        <div className="grid grid-cols-12 gap-10">
          {/* Left Column: Versioning & Distribution */}
          <div className="col-span-12 lg:col-span-7 space-y-8">
            {/* Versioning Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <Rocket className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">Release Management</h2>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Minimum Version</label>
                  <input
                    type="text"
                    name="minVersion"
                    value={formData.minVersion || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                    placeholder="1.0.0"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Latest Version</label>
                  <input
                    type="text"
                    name="latestVersion"
                    value={formData.latestVersion || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                    placeholder="1.1.5"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-indigo-600 uppercase tracking-widest ml-1">Review Version</label>
                  <input
                    type="text"
                    name="reviewVersion"
                    value={formData.reviewVersion || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                    placeholder="1.1.0"
                  />
                </div>
              </div>
            </div>

            {/* Distribution Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <Smartphone className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">Store Endpoints</h2>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-blue-600 uppercase tracking-widest ml-1">App Store URL</label>
                  <input
                    type="url"
                    name="iosUrl"
                    value={formData.iosUrl || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                    placeholder="https://apps.apple.com/..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold text-emerald-600 uppercase tracking-widest ml-1">Play Store URL</label>
                  <input
                    type="url"
                    name="androidUrl"
                    value={formData.androidUrl || ''}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                    placeholder="https://play.google.com/..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Policies & Messaging */}
          <div className="col-span-12 lg:col-span-5 flex flex-col gap-6 lg:border-l lg:border-gray-50 lg:pl-10">
            <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                <Info className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Update Policy</h2>
            </div>

            <div className="flex items-center justify-between p-4 bg-rose-50/30 rounded-2xl border border-rose-100/50">
              <div>
                <h4 className="text-sm font-bold text-gray-900">Enforce Mandatory Update</h4>
                <p className="text-[10px] text-gray-500 font-medium tracking-tight">Blocks app interaction until updated.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="forceUpdate"
                  checked={formData.forceUpdate || false}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
              </label>
            </div>

            <div className="flex-1 flex flex-col gap-2">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">User Announcement Message</label>
              <textarea
                name="updateMessage"
                value={formData.updateMessage || ''}
                onChange={handleChange}
                className="flex-1 w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none resize-none min-h-[120px]"
                placeholder="Tell users why they should update..."
              />
              <p className="text-[10px] text-gray-400 font-medium italic ml-1">This message will be displayed in the update prompt.</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
