import { useQuery } from '@tanstack/react-query'
import { User } from '@/types'
import { authApi } from '@/api'

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ['user'],
    queryFn: async () => {
      return await authApi.getProfile()
    },
    retry: false,
  })

  return { user, isLoading, isAuthenticated: !!user, error }
}
