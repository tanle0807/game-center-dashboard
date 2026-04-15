import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { appConfigApi, UpdateAppConfigRequest } from '@/api'

// Get current app configuration
export function useAppConfig() {
  return useQuery({
    queryKey: ['appConfig'],
    queryFn: async () => {
      return await appConfigApi.get()
    },
  })
}

// Update app configuration
export function useUpdateAppConfig() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateAppConfigRequest) => {
      return await appConfigApi.update(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appConfig'] })
    },
  })
}
