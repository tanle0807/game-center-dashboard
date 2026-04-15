import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useCreateAgent, useCreatePlayer } from '@/hooks/useUsers'
import { Button } from '@/components/Button'
import { DetailPageLayout, DetailSection } from '@/components/DetailPageLayout'

const commonPermissions = ['player:create', 'report:view', 'content:manage', 'topic:manage']

export default function CreateUserPage() {
  const navigate = useNavigate()
  const { type } = useParams<{ type: 'agent' | 'player' }>()
  const isAgent = type === 'agent'

  const createAgent = useCreateAgent()
  const createPlayer = useCreatePlayer()
  const mutation = isAgent ? createAgent : createPlayer

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    name: '',
    phoneCode: '',
    phoneNumber: '',
    remark: '',
    permissions: [] as string[],
  })
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handlePermissionToggle = (permission: string) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter((p) => p !== permission)
        : [...prev.permissions, permission],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        name: formData.name || undefined,
        phoneCode: formData.phoneCode || undefined,
        phoneNumber: formData.phoneNumber || undefined,
        remark: formData.remark || undefined,
        ...(isAgent && { permissions: formData.permissions }),
      }
      await mutation.mutateAsync(payload as any)
      navigate('/dashboard/users')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DetailPageLayout
        title={`Create ${isAgent ? 'Agent' : 'Player'} User`}
        backTo="/dashboard/users"
        actions={
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-3">
            <h3 className="font-semibold text-base text-gray-900 mb-4">Actions</h3>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="w-full"
            >
              {mutation.isPending ? 'Creating…' : 'Create User'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/dashboard/users')}
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        }
      >
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Account */}
        <DetailSection title="Account Credentials">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter username"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter email"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter password"
              />
            </div>
          </div>
        </DetailSection>

        {/* Profile */}
        <DetailSection title="Profile">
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
          </div>
        </DetailSection>

        {/* Permissions — agent only */}
        {isAgent && (
          <DetailSection title="Permissions">
            <div className="space-y-3">
              {commonPermissions.map((perm) => (
                <label key={perm} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.permissions.includes(perm)}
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
