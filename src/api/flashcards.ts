import axios from './axios'
import { ApiResponse } from '@/types'

export interface Flashcard {
  _id: string
  question: string
  answer: string
  userId: string
  status: 'in_progress' | 'error' | 'active' | 'deleted' | 'archived' | 'is_existed'
  isReported: boolean
  createdAt: string
  updatedAt: string
}

export interface FlashcardReport {
  _id: string
  flashcardId: string
  userId: string
  reason: string
  isAdminChecked: boolean
  isVerified: boolean
  note?: string
  createdAt: string
  updatedAt: string
}

export const flashcardsApi = {
  list: async (
    page = 1,
    limit = 20,
    filters?: {
      status?: 'in_progress' | 'error' | 'active' | 'deleted' | 'archived' | 'is_existed'
      userId?: string
      isReported?: boolean
      search?: string
    }
  ) => {
    const response = await axios.get<ApiResponse<{ data: Flashcard[]; total: number }>>(
      '/dashboard/flashcards',
      { params: { page, limit, ...filters } }
    )
    return response.data.data
  },

  getById: async (flashcardId: string) => {
    const response = await axios.get<ApiResponse<Flashcard>>(
      `/dashboard/flashcards/${flashcardId}`
    )
    return response.data.data
  },

  listReports: async (page = 1, limit = 20, isAdminChecked = false) => {
    const response = await axios.get<ApiResponse<{ data: FlashcardReport[]; total: number }>>(
      '/dashboard/flashcards/reports',
      { params: { page, limit, isAdminChecked } }
    )
    return response.data.data
  },

  resolveReport: async (
    reportId: string,
    data: {
      isAdminChecked: boolean
      isVerified: boolean
      note?: string
    }
  ) => {
    const response = await axios.patch<ApiResponse<FlashcardReport>>(
      `/dashboard/flashcards/reports/${reportId}`,
      data
    )
    return response.data.data
  },
}
