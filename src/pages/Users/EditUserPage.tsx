import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useUser, useUpdateUser, useUpdateUserPermissions } from '@/hooks/useUsers'
import { Button } from '@/components/Button'
import { DetailPageLayout, DetailSection } from '@/components/DetailPageLayout'

const commonPermissions = ['player:create', 'report:view', 'content:manage', 'topic:manage']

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
  const [errorMsg, setErrorMsg] = useState('')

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

  if (!userId) return <div className="p-8 text-red-600">Invalid user ID</div>
  if (error) return (
    <div className="p-8">
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        Error loading user details
      </div>
    </div>
  )
  if (isLoading || !user) return <div className="p-8 text-center">Loading user details…</div>

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handlePermissionToggle = (permission: string) => {
    setPermissions((prev) =>
      prev.includes(permission) ? prev.filter((p) => p !== permission) : [...prev, permission]
    )
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      await updateUser.mutateAsync({
        name: formData.name || undefined,
        phoneCode: formData.phoneCode || undefined,
        phoneNumber: formData.phoneNumber || undefined,
        remark: formData.remark || undefined,
        inviteCode: formData.inviteCode || undefined,
      })
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to update user')
    }
  }

  const handleSavePermissions = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      await updatePermissions.mutateAsync({ permissions })
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to update permissions')
    }
  }

  const isProfileTab = activeTab === 'profile'
  const isPermissionsTab = activeTab === 'permissions' && user.role === 'agent'

  return (
    <form onSubmit={isProfileTab ? handleSaveProfile : handleSavePermissions}>
      <DetailPageLayout
        title={`Edit: ${user.username}`}
        backTo={`/dashboard/users/${userId}`}
        actions={
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-3">
            <h3 className="font-semibold text-base text-gray-900 mb-4">Actions</h3>
            <Button
              type="submit"
              disabled={updateUser.isPending || updatePermissions.isPending}
              className="w-full"
            >
              {updateUser.isPending || updatePermissions.isPending ? 'Saving…' : 'Save Changes'}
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
        }
      >
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {errorMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex space-x-6">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`py-3 px-1 border-b-2 font-semibold text-sm transition-colors ${
                activeTab === 'profile'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              Profile
            </button>
            {user.role === 'agent' && (
              <button
                type="button"
                onClick={() => setActiveTab('permissions')}
                className={`py-3 px-1 border-b-2 font-semibold text-sm transition-colors ${
                  activeTab === 'permissions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                Permissions
              </button>
            )}
          </div>
        </div>

        {/* Profile Tab */}
        {isProfileTab && (
          <DetailSection title="Profile Information">
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter full name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Code</label>
                  <input
                    type="text"
                    name="phoneCode"
                    value={formData.phoneCode}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., +84"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="text"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 912345678"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Remark</label>
                <textarea
                  name="remark"
                  value={formData.remark}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter remark or notes"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Invite Code{' '}
                  <span className="text-xs font-normal text-gray-400">(admin only, exactly 5 characters)</span>
                </label>
                <input
                  type="text"
                  name="inviteCode"
                  value={formData.inviteCode}
                  onChange={handleChange}
                  maxLength={5}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., ABC12"
                />
              </div>
            </div>
          </DetailSection>
        )}

        {/* Permissions Tab */}
        {isPermissionsTab && (
          <DetailSection title="User Permissions">
            <div className="space-y-3">
              {commonPermissions.map((perm) => (
                <label key={perm} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={permissions.includes(perm)}
                    onChange={() => handlePermissionToggle(perm)}
                    className="w-4 h-4 border-gray-300 rounded accent-blue-500"
                  />
                  <span className="text-sm text-gray-700 font-mono">{perm}</span>
                </label>
              ))}
            </div>
          </DetailSection>
        )}
      </DetailPageLayout>
    </form>
  )
}
