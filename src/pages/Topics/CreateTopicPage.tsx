import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateTopic } from '@/hooks/useTopics'
import { CreateTopicRequest } from '@/api'
import { DetailPageLayout, DetailSection } from '@/components/DetailPageLayout'
import { Button } from '@/components/Button'

export default function CreateTopicPage() {
  const navigate = useNavigate()
  const createMutation = useCreateTopic()

  const [formData, setFormData] = useState<CreateTopicRequest>({
    name: '',
    category: 'learning',
    status: 'active',
    priority: 0,
  })
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'priority' ? parseInt(value, 10) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!formData.name.trim()) {
      setError('Topic name is required')
      return
    }
    try {
      await createMutation.mutateAsync(formData)
      navigate('/dashboard/topics')
    } catch (err) {
      setError((err as Error)?.message || 'Failed to create topic')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DetailPageLayout
        title="Create Topic"
        backTo="/dashboard/topics"
        actions={
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-3">
            <h3 className="font-semibold text-base text-gray-900 mb-4">Actions</h3>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full"
            >
              {createMutation.isPending ? 'Creating…' : 'Create Topic'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/dashboard/topics')}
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

        <DetailSection title="Topic Details">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Topic Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Business English"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="learning">Learning</option>
                <option value="real-life">Real-life</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
              <select
                name="status"
                value={formData.status || 'active'}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
              <input
                type="number"
                name="priority"
                value={formData.priority || 0}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Higher = higher priority"
              />
            </div>
          </div>
        </DetailSection>
      </DetailPageLayout>
    </form>
  )
}
