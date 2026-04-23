import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { LoginRequest } from '@/types'
import { authApi } from '@/api'

export function useLogin() {
  const navigate = useNavigate()

  const mutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      return await authApi.login(credentials)
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.access_token)
      navigate('/dashboard/statistics')
    },
  })

  return mutation
}
