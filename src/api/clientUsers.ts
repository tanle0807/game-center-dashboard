import axios from './axios'
import { ApiResponse } from '@/types'

export interface ClientUser {
  _id: string
  email: string
  oauthProvider: 'google' | 'apple' | 'preview'
  status: 'active' | 'deleted' | 'suspended'
  isPreview: boolean
  createdAt: string
}

export interface ClientUserDetail extends ClientUser {
  stats?: {
    totalFlashcards: number
    activeSubscription: boolean
  }
}

export const clientUsersApi = {
  list: async (
    page = 1,
    limit = 20,
    filters?: {
      status?: 'active' | 'deleted' | 'suspended'
      oauthProvider?: 'google' | 'apple' | 'preview'
      search?: string
    }
  ) => {
    const response = await axios.get<ApiResponse<ClientUser[] | { data: ClientUser[]; total: number }>>(
      '/dashboard/client-users',
      { params: { page, limit, ...filters } }
    )
    
    const result = response.data.data
    // If the API returns an array directly in the data field
    if (Array.isArray(result)) {
      return {
        data: result,
        total: result.length
      }
    }
    // If the API returns the expected object with data and total
    return result
  },

  getById: async (userId: string) => {
    const response = await axios.get<ApiResponse<ClientUserDetail>>(
      `/dashboard/client-users/${userId}`
    )
    return response.data.data
  },

  suspend: async (userId: string) => {
    const response = await axios.patch<ApiResponse<ClientUser>>(
      `/dashboard/client-users/${userId}/suspend`
    )
    return response.data.data
  },

  restore: async (userId: string) => {
    const response = await axios.patch<ApiResponse<ClientUser>>(
      `/dashboard/client-users/${userId}/restore`
    )
    return response.data.data
  },

  delete: async (userId: string) => {
    await axios.delete(`/dashboard/client-users/${userId}`)
  },
}
