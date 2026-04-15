import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useCreateAgent, useCreatePlayer } from '@/hooks/useUsers'
import { Button } from '@/components/Button'
import { ArrowLeft } from 'lucide-react'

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
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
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
    setLoading(true)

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
            onClick={() => navigate('/dashboard/users')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            title="Back to list"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Create {isAgent ? 'Agent' : 'Player'} User</h1>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Username */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">Username *</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter username"
          />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter email"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">Password *</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter password"
          />
        </div>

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

        {/* Permissions (only for agents) */}
        {isAgent && (
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-3">Permissions</label>
            <div className="space-y-2">
              {commonPermissions.map((perm) => (
                <label key={perm} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.permissions.includes(perm)}
                    onChange={() => handlePermissionToggle(perm)}
                    className="w-4 h-4 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">{perm}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-4">
          <Button
            type="submit"
            variant="default"
            disabled={loading || mutation.isPending}
            className="w-full"
          >
            {loading || mutation.isPending ? 'Creating...' : 'Create User'}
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
      </form>
    </div>
  )
}
