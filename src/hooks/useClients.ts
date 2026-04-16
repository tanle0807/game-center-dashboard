import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { clientUsersApi } from '@/api'

// List client users
export function useClients(
  page = 1,
  limit = 20,
  filters?: { status?: 'active' | 'deleted' | 'suspended'; search?: string }
) {
  return useQuery({
    queryKey: ['clients', page, limit, filters],
    queryFn: async () => {
      return await clientUsersApi.list(page, limit, filters)
    },
  })
}

// Get client user by ID
export function useClient(clientId: string) {
  return useQuery({
    queryKey: ['client', clientId],
    queryFn: async () => {
      return await clientUsersApi.getById(clientId)
    },
    enabled: !!clientId,
  })
}

// Delete client user
export function useDeleteClient(clientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      return await clientUsersApi.delete(clientId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
  })
}

// Suspend client user
export function useSuspendClient(clientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      return await clientUsersApi.suspend(clientId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client', clientId] })
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
  })
}

// Restore client user
export function useRestoreClient(clientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      return await clientUsersApi.restore(clientId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
  })
}

export function useClientSettings(clientId: string) {
  return useQuery({
    queryKey: ['client-settings', clientId],
    queryFn: () => clientUsersApi.getSettings(clientId),
    enabled: !!clientId,
  })
}

export function useClientSubscriptions(clientId: string) {
  return useQuery({
    queryKey: ['client-subscriptions', clientId],
    queryFn: () => clientUsersApi.getSubscriptions(clientId),
    enabled: !!clientId,
  })
}

export function useClientInvoices(clientId: string) {
  return useQuery({
    queryKey: ['client-invoices', clientId],
    queryFn: () => clientUsersApi.getInvoices(clientId),
    enabled: !!clientId,
  })
}

export function useClientFlashcards(clientId: string, page = 1, limit = 20) {
  return useQuery({
    queryKey: ['client-flashcards', clientId, page, limit],
    queryFn: () => clientUsersApi.getFlashcards(clientId, page, limit),
    enabled: !!clientId,
  })
}

export function useAddSubscription(clientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (period: any) => clientUsersApi.addSubscription(clientId, period),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['client-subscriptions', clientId] })
      queryClient.invalidateQueries({ queryKey: ['client', clientId] })
    },
  })
}
