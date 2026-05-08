import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { flashcardsApi } from '@/api'

export function useFlashcards(
  page = 1,
  limit = 20,
  filters?: {
    status?: 'in_progress' | 'error' | 'active' | 'deleted' | 'archived' | 'is_existed'
    userId?: string
    isReported?: boolean
    search?: string
  }
) {
  return useQuery({
    queryKey: ['flashcards', page, limit, filters],
    queryFn: async () => {
      return await flashcardsApi.list(page, limit, filters)
    },
  })
}

export function useFlashcard(flashcardId: string) {
  return useQuery({
    queryKey: ['flashcard', flashcardId],
    queryFn: async () => {
      return await flashcardsApi.getById(flashcardId)
    },
    enabled: !!flashcardId,
  })
}

export function useFlashcardReports(page = 1, limit = 20, isAdminChecked = false) {
  return useQuery({
    queryKey: ['flashcardReports', page, limit, isAdminChecked],
    queryFn: async () => {
      return await flashcardsApi.listReports(page, limit, isAdminChecked)
    },
  })
}

export function useDeleteFlashcards() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (flashcardIds: string[]) => flashcardsApi.deleteBulk(flashcardIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcards'] })
    },
  })
}

export function useResolveFlashcardReport(reportId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: {
      isAdminChecked: boolean
      isVerified: boolean
      note?: string
    }) => {
      return await flashcardsApi.resolveReport(reportId, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcardReports'] })
      queryClient.invalidateQueries({ queryKey: ['flashcards'] })
    },
  })
}
