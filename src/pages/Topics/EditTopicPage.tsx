import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/Button'
import { useTopic, useUpdateTopic } from '@/hooks/useTopics'
import { UpdateTopicRequest } from '@/api'

export default function EditTopicPage() {
  const navigate = useNavigate()
  const { topicId } = useParams<{ topicId: string }>()
  const [formData, setFormData] = useState<UpdateTopicRequest>({})
  const [error, setError] = useState<string | null>(null)

  // Hooks must be at the top level, always called
  const { data: topic, isLoading } = useTopic(topicId || '')
  const updateMutation = useUpdateTopic(topicId || '')

  useEffect(() => {
    if (topic) {
      setFormData({
        name: topic.name,
        category: topic.category,
        status: topic.status,
        priority: topic.priority,
      })
    }
  }, [topic])

  if (!topicId) return <div>Topic not found</div>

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

    if (!formData.name?.trim()) {
      setError('Topic name is required')
      return
    }

    try {
      await updateMutation.mutateAsync(formData)
      navigate('/dashboard/topics')
    } catch (err) {
      setError((err as Error)?.message || 'Failed to update topic')
    }
  }

  if (isLoading) return <div className="text-center py-8">Loading...</div>
  if (!topic) return <div>Topic not found</div>

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/topics')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            title="Back to list"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Topic</h1>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg border border-gray-200 p-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Topic Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
          <select
            name="category"
            value={formData.category || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="learning">Learning</option>
            <option value="real-life">Real-life</option>
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            name="status"
            value={formData.status || 'active'}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
          <input
            type="number"
            name="priority"
            value={formData.priority ?? 0}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/dashboard/topics')}>
            Cancel
          </Button>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Updating...' : 'Update Topic'}
          </Button>
        </div>
      </form>
    </div>
  )
}
