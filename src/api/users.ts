import axios from './axios'
import {
  ApiResponse,
  DashboardUser,
  UserListResponse,
  UserTreeResponse,
  CreateAgentRequest,
  CreatePlayerRequest,
  UpdateUserRequest,
  UpdatePermissionsRequest,
} from '@/types'

export const usersApi = {
  list: async (page = 1, limit = 20) => {
    const response = await axios.get<ApiResponse<UserListResponse>>(
      '/dashboard/users',
      { params: { page, limit } }
    )
    return response.data.data
  },

  getById: async (userId: string) => {
    const response = await axios.get<ApiResponse<DashboardUser>>(
      `/dashboard/users/${userId}`
    )
    return response.data.data
  },

  getTree: async () => {
    const response = await axios.get<ApiResponse<UserTreeResponse>>(
      '/dashboard/users/tree/me'
    )
    return response.data.data
  },

  createAgent: async (data: CreateAgentRequest) => {
    const response = await axios.post<ApiResponse<DashboardUser>>(
      '/dashboard/users/agents',
      data
    )
    return response.data.data
  },

  createPlayer: async (data: CreatePlayerRequest) => {
    const response = await axios.post<ApiResponse<DashboardUser>>(
      '/dashboard/users/players',
      data
    )
    return response.data.data
  },

  update: async (userId: string, data: UpdateUserRequest) => {
    const response = await axios.patch<ApiResponse<DashboardUser>>(
      `/dashboard/users/${userId}`,
      data
    )
    return response.data.data
  },

  delete: async (userId: string) => {
    await axios.delete(`/dashboard/users/${userId}`)
  },

  updatePermissions: async (userId: string, data: UpdatePermissionsRequest) => {
    const response = await axios.post<ApiResponse<DashboardUser>>(
      `/dashboard/users/${userId}/permissions`,
      data
    )
    return response.data.data
  },
}
