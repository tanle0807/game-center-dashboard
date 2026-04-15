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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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
    <div className="p-8 max-w-5xl mx-auto space-y-12">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 text-blue-600 mb-1">
          <Settings className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-widest">System Core</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">App Configuration</h1>
        <p className="text-gray-500 font-medium">Manage deployment versions, store links, and force update policies.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column - Instructions */}
        <div className="space-y-8">
           <div className="bg-blue-50/50 rounded-3xl p-8 border border-blue-100">
              <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Rocket className="w-5 h-5" />
                Version Control
              </h3>
              <p className="text-blue-800/70 text-sm leading-relaxed mb-6">
                Critical updates are managed here. Setting a <strong>Minimum Version</strong> higher than a user's current app version will trigger the update prompt.
              </p>
              <ul className="space-y-3">
                <li className="flex gap-3 text-xs font-semibold text-blue-900/60">
                   <div className="mt-1"><CheckCircle2 className="w-3 h-3" /></div>
                   Semantic versioning required (e.g. 1.2.0)
                </li>
                <li className="flex gap-3 text-xs font-semibold text-blue-900/60">
                   <div className="mt-1"><CheckCircle2 className="w-3 h-3" /></div>
                   Force update overrides user choice
                </li>
              </ul>
           </div>

           <div className="bg-amber-50/50 rounded-3xl p-8 border border-amber-100">
              <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                Store Sync
              </h3>
              <p className="text-amber-800/70 text-sm leading-relaxed">
                Ensure both iOS and Android URLs are valid App Store and Play Store links to avoid redirection errors.
              </p>
           </div>
        </div>

        {/* Right Column - Form */}
        <div className="lg:col-span-2">
          {successMessage && (
            <div className="mb-8 flex items-center gap-3 bg-emerald-50 border border-emerald-100 text-emerald-700 px-6 py-4 rounded-2x; shadow-sm animate-in fade-in slide-in-from-top-4">
              <CheckCircle2 className="w-5 h-5" />
              <p className="font-bold text-sm">{successMessage}</p>
            </div>
          )}

          {errorMessage && (
            <div className="mb-8 flex items-center gap-3 bg-rose-50 border border-rose-100 text-rose-700 px-6 py-4 rounded-2xl shadow-sm animate-in fade-in slide-in-from-top-4">
              <AlertCircle className="w-5 h-5" />
              <p className="font-bold text-sm">{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Versioning Section */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 space-y-8">
               <div className="flex items-center gap-3 border-b border-gray-50 pb-6">
                 <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <Rocket className="w-5 h-5" />
                 </div>
                 <h2 className="text-xl font-bold text-gray-900">Release Management</h2>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 space-y-8">
               <div className="flex items-center gap-3 border-b border-gray-50 pb-6">
                 <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                    <Smartphone className="w-5 h-5" />
                 </div>
                 <h2 className="text-xl font-bold text-gray-900">Store Endpoints</h2>
               </div>

               <div className="space-y-6">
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

            {/* Meta Section */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 space-y-8">
               <div className="flex items-center gap-3 border-b border-gray-50 pb-6">
                 <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                    <Info className="w-5 h-5" />
                 </div>
                 <h2 className="text-xl font-bold text-gray-900">Review Meta</h2>
               </div>

               <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Current Review Version</label>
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

            <div className="flex justify-end pt-4">
              <Button type="submit" size="lg" disabled={updateMutation.isPending} className="px-12 py-6 rounded-3xl font-black text-lg shadow-xl shadow-blue-100">
                {updateMutation.isPending ? 'Propagating Defaults...' : 'Apply System Configuration'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
