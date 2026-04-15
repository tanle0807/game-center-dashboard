import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useContent, useUpdateContent } from '@/hooks/useContent'
import { UpdateContentRequest } from '@/api'
import { Button } from '@/components/Button'
import { DetailPageLayout, DetailSection } from '@/components/DetailPageLayout'

export default function EditContentPage() {
  const navigate = useNavigate()
  const { contentId } = useParams<{ contentId: string }>()
  const [formData, setFormData] = useState<UpdateContentRequest>({})
  const [error, setError] = useState<string | null>(null)

  const { data: content, isLoading } = useContent(contentId || '')
  const updateMutation = useUpdateContent(contentId || '')

  useEffect(() => {
    if (content) {
      setFormData({ type: content.type, title: content.title, content: content.content })
    }
  }, [content])

  if (!contentId) return <div>Content not found</div>
  if (isLoading) return <div className="text-center py-8">Loading…</div>
  if (!content) return <div>Content not found</div>

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!formData.title?.trim()) { setError('Title is required'); return }
    if (!formData.content?.trim()) { setError('Content is required'); return }
    try {
      await updateMutation.mutateAsync(formData)
      navigate('/dashboard/content')
    } catch (err) {
      setError((err as Error)?.message || 'Failed to update content')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DetailPageLayout
        title={`Edit: ${content.title}`}
        backTo="/dashboard/content"
        actions={
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-3">
            <h3 className="font-semibold text-base text-gray-900 mb-4">Actions</h3>
            <Button type="submit" disabled={updateMutation.isPending} className="w-full">
              {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/dashboard/content')}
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

        <DetailSection title="Content Details">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Content Type <span className="text-red-500">*</span>
              </label>
              <select
                name="type"
                value={formData.type || ''}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="terms-of-service">Terms of Service</option>
                <option value="privacy-policy">Privacy Policy</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title || ''}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Content <span className="text-red-500">*</span>
              </label>
              <textarea
                name="content"
                value={formData.content || ''}
                onChange={handleChange}
                rows={16}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              />
            </div>
          </div>
        </DetailSection>
      </DetailPageLayout>
    </form>
  )
}
