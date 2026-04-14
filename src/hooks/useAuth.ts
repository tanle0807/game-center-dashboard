import { useQuery } from '@tanstack/react-query'
import { User } from '@/types'
import axios from '@/api/axios'

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await axios.get('/auth/me')
      return response.data.data
    },
    retry: false,
  })

  return { user, isLoading, isAuthenticated: !!user, error }
}
