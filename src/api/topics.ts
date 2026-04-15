import axios from './axios'
import { ApiResponse } from '@/types'

export interface Topic {
  _id: string
  name: string
  category: 'learning' | 'real-life'
  status: 'active' | 'draft' | 'archived'
  priority: number
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateTopicRequest {
  name: string
  category: 'learning' | 'real-life'
  status?: 'active' | 'draft' | 'archived'
  priority?: number
}

export interface UpdateTopicRequest {
  name?: string
  category?: 'learning' | 'real-life'
  status?: 'active' | 'draft' | 'archived'
  priority?: number
}

export const topicsApi = {
  list: async (page = 1, limit = 20) => {
    const response = await axios.get<ApiResponse<Topic[] | { data: Topic[]; total: number }>>(
      '/dashboard/topics',
      { params: { page, limit } }
    )
    const result = response.data.data
    if (Array.isArray(result)) {
      return {
        data: result,
        total: result.length,
      }
    }
    return result
  },

  getById: async (topicId: string) => {
    const response = await axios.get<ApiResponse<Topic>>(
      `/dashboard/topics/${topicId}`
    )
    return response.data.data
  },

  create: async (data: CreateTopicRequest) => {
    const response = await axios.post<ApiResponse<Topic>>(
      '/dashboard/topics',
      data
    )
    return response.data.data
  },

  update: async (topicId: string, data: UpdateTopicRequest) => {
    const response = await axios.patch<ApiResponse<Topic>>(
      `/dashboard/topics/${topicId}`,
      data
    )
    return response.data.data
  },

  delete: async (topicId: string) => {
    await axios.delete(`/dashboard/topics/${topicId}`)
  },
}
