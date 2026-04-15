import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { topicsApi, CreateTopicRequest, UpdateTopicRequest } from '@/api'

// List all topics
export function useTopics(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['topics', page, limit],
    queryFn: async () => {
      return await topicsApi.list(page, limit)
    },
  })
}

// Get single topic by ID
export function useTopic(topicId: string) {
  return useQuery({
    queryKey: ['topic', topicId],
    queryFn: async () => {
      return await topicsApi.getById(topicId)
    },
    enabled: !!topicId,
  })
}

// Create topic mutation
export function useCreateTopic() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateTopicRequest) => {
      return await topicsApi.create(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topics'] })
    },
  })
}

// Update topic mutation
export function useUpdateTopic(topicId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateTopicRequest) => {
      return await topicsApi.update(topicId, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topic', topicId] })
      queryClient.invalidateQueries({ queryKey: ['topics'] })
    },
  })
}

// Delete topic mutation
export function useDeleteTopic(topicId?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id?: string) => {
      const idToDelete = id || topicId
      if (!idToDelete) throw new Error('No topic ID provided')
      return await topicsApi.delete(idToDelete)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topics'] })
    },
  })
}
