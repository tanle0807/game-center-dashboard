import axios from './axios'
import { ApiResponse, LoginRequest, LoginResponse, User } from '@/types'

export const authApi = {
  login: async (credentials: LoginRequest) => {
    const response = await axios.post<{ data: LoginResponse }>(
      '/dashboard/auth/login',
      credentials
    )
    return response.data.data
  },

  getProfile: async () => {
    const response = await axios.get<ApiResponse<User>>('/dashboard/auth/me')
    return response.data.data
  },
}
