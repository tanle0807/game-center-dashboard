import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { LoginRequest, LoginResponse } from '@/types'
import axios from '@/api/axios'

export function useLogin() {
  const navigate = useNavigate()

  const mutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const response = await axios.post<LoginResponse>('/auth/login', credentials)
      return response.data.data
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.token)
      navigate('/dashboard')
    },
  })

  return mutation
}
