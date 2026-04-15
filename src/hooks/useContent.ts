import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { contentApi, CreateContentRequest, UpdateContentRequest } from '@/api'

// List all content
export function useContents(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['contents', page, limit],
    queryFn: async () => {
      return await contentApi.list(page, limit)
    },
  })
}

// Get single content by ID
export function useContent(contentId: string) {
  return useQuery({
    queryKey: ['content', contentId],
    queryFn: async () => {
      return await contentApi.getById(contentId)
    },
    enabled: !!contentId,
  })
}

// Create content mutation
export function useCreateContent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateContentRequest) => {
      return await contentApi.create(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contents'] })
    },
  })
}

// Update content mutation
export function useUpdateContent(contentId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateContentRequest) => {
      return await contentApi.update(contentId, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['content', contentId] })
      queryClient.invalidateQueries({ queryKey: ['contents'] })
    },
  })
}

// Delete content mutation
export function useDeleteContent(contentId?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id?: string) => {
      const idToDelete = id || contentId
      if (!idToDelete) throw new Error('No content ID provided')
      return await contentApi.delete(idToDelete)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contents'] })
    },
  })
}
