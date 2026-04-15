import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/Button'
import { useContent, useUpdateContent } from '@/hooks/useContent'
import { UpdateContentRequest } from '@/api'

export default function EditContentPage() {
  const navigate = useNavigate()
  const { contentId } = useParams<{ contentId: string }>()
  const [formData, setFormData] = useState<UpdateContentRequest>({})
  const [error, setError] = useState<string | null>(null)

  // Use hooks unconditionally at the top level
  const { data: content, isLoading } = useContent(contentId || '')
  const updateMutation = useUpdateContent(contentId || '')

  // useEffect can be conditional - it's not a Hook call restriction issue
  useEffect(() => {
    if (content) {
      setFormData({
        type: content.type,
        title: content.title,
        content: content.content,
      })
    }
  }, [content])

  if (!contentId) return <div>Content not found</div>

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!formData.title?.trim()) {
      setError('Title is required')
      return
    }

    if (!formData.content?.trim()) {
      setError('Content is required')
      return
    }

    try {
      await updateMutation.mutateAsync(formData)
      navigate('/dashboard/content')
    } catch (err) {
      setError((err as Error)?.message || 'Failed to update content')
    }
  }

  if (isLoading) return <div className="text-center py-8">Loading...</div>
  if (!content) return <div>Content not found</div>

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/content')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            title="Back to list"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Content</h1>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg border border-gray-200 p-6">
        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Content Type *</label>
          <select
            name="type"
            value={formData.type || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="terms-of-service">Terms of Service</option>
            <option value="privacy-policy">Privacy Policy</option>
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Content *</label>
          <textarea
            name="content"
            value={formData.content || ''}
            onChange={handleChange}
            rows={12}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={() => navigate('/dashboard/content')}>
            Cancel
          </Button>
          <Button type="submit" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Updating...' : 'Update Content'}
          </Button>
        </div>
      </form>
    </div>
  )
}
