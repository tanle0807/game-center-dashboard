import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useUser, useUpdateUser, useUpdateUserPermissions } from '@/hooks/useUsers'
import { Button } from '@/components/Button'
import { ArrowLeft } from 'lucide-react'

export default function EditUserPage() {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const { data: user, isLoading, error } = useUser(userId || '')
  const updateUser = useUpdateUser(userId || '')
  const updatePermissions = useUpdateUserPermissions(userId || '')

  const [formData, setFormData] = useState({
    name: '',
    phoneCode: '',
    phoneNumber: '',
    remark: '',
    inviteCode: '',
  })

  const [permissions, setPermissions] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState<'profile' | 'permissions'>('profile')
  const [error_, setError_] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phoneCode: user.phoneCode || '',
        phoneNumber: user.phoneNumber || '',
        remark: user.remark || '',
        inviteCode: '',
      })
      setPermissions(user.permissions || [])
    }
  }, [user])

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handlePermissionToggle = (permission: string) => {
    setPermissions((prev) =>
      prev.includes(permission) ? prev.filter((p) => p !== permission) : [...prev, permission]
    )
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setError_('')
    setLoading(true)

    try {
      const payload = {
        name: formData.name || undefined,
        phoneCode: formData.phoneCode || undefined,
        phoneNumber: formData.phoneNumber || undefined,
        remark: formData.remark || undefined,
        inviteCode: formData.inviteCode || undefined,
      }

      await updateUser.mutateAsync(payload)
    } catch (err: any) {
      setError_(err.response?.data?.message || 'Failed to update user')
    } finally {
      setLoading(false)
    }
  }

  const handleSavePermissions = async (e: React.FormEvent) => {
    e.preventDefault()
    setError_('')
    setLoading(true)

    try {
      await updatePermissions.mutateAsync({ permissions })
    } catch (err: any) {
      setError_(err.response?.data?.message || 'Failed to update permissions')
    } finally {
      setLoading(false)
    }
  }

  const commonPermissions = ['player:create', 'report:view', 'content:manage', 'topic:manage']

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/dashboard/users/${userId}`)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            title="Back to details"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Edit User: {user.username}</h1>
        </div>
      </div>

      {error_ && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error_}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 border-b">
        <div className="flex space-x-8">
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'profile'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Profile
          </button>
          {user.role === 'agent' && (
            <button
              onClick={() => setActiveTab('permissions')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'permissions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Permissions
            </button>
          )}
        </div>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter full name"
            />
          </div>

          {/* Phone */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Phone Code</label>
              <input
                type="text"
                name="phoneCode"
                value={formData.phoneCode}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., +84"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Phone Number</label>
              <input
                type="text"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 912345678"
              />
            </div>
          </div>

          {/* Remark */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">Remark</label>
            <textarea
              name="remark"
              value={formData.remark}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter remark or notes"
            />
          </div>

          {/* Invite Code (admin only) */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Invite Code (admin only, exactly 5 characters)
            </label>
            <input
              type="text"
              name="inviteCode"
              value={formData.inviteCode}
              onChange={handleChange}
              maxLength={5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., ABC12"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <Button
              type="submit"
              variant="default"
              disabled={loading || updateUser.isPending}
              className="w-full"
            >
              {loading || updateUser.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(`/dashboard/users/${userId}`)}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Permissions Tab */}
      {activeTab === 'permissions' && user.role === 'agent' && (
        <form onSubmit={handleSavePermissions} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">
              User Permissions
            </label>
            <div className="space-y-2">
              {commonPermissions.map((perm) => (
                <label key={perm} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={permissions.includes(perm)}
                    onChange={() => handlePermissionToggle(perm)}
                    className="w-4 h-4 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">{perm}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <Button
              type="submit"
              variant="default"
              disabled={loading || updatePermissions.isPending}
              className="w-full"
            >
              {loading || updatePermissions.isPending ? 'Saving...' : 'Save Permissions'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(`/dashboard/users/${userId}`)}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
