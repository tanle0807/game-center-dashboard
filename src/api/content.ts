import axios from './axios'
import { ApiResponse } from '@/types'

export interface Content {
  _id: string
  type: 'terms-of-service' | 'privacy-policy'
  title: string
  content: string
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateContentRequest {
  type: 'terms-of-service' | 'privacy-policy'
  title: string
  content: string
}

export interface UpdateContentRequest {
  type?: 'terms-of-service' | 'privacy-policy'
  title?: string
  content?: string
}

export const contentApi = {
  list: async (page = 1, limit = 20) => {
    const response = await axios.get<ApiResponse<Content[] | { data: Content[]; total: number }> | Content[]>(
      '/dashboard/content',
      { params: { page, limit } }
    )
    
    // Handle if response.data is the array directly
    if (Array.isArray(response.data)) {
      return {
        data: response.data,
        total: response.data.length,
      }
    }

    const result = response.data.data
    if (Array.isArray(result)) {
      return {
        data: result,
        total: result.length,
      }
    }
    return result
  },

  getById: async (contentId: string) => {
    const response = await axios.get<ApiResponse<Content>>(
      `/dashboard/content/${contentId}`
    )
    return response.data.data
  },

  create: async (data: CreateContentRequest) => {
    const response = await axios.post<ApiResponse<Content>>(
      '/dashboard/content',
      data
    )
    return response.data.data
  },

  update: async (contentId: string, data: UpdateContentRequest) => {
    const response = await axios.patch<ApiResponse<Content>>(
      `/dashboard/content/${contentId}`,
      data
    )
    return response.data.data
  },

  delete: async (contentId: string) => {
    await axios.delete(`/dashboard/content/${contentId}`)
  },
}
