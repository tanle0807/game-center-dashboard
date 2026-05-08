import axios from './axios'
import { ApiResponse } from '@/types'

export interface Flashcard {
  _id: string
  userId: string
  word: string
  wordType: string
  wordTranslation: string
  pronunciation: string
  meaning: string
  meaningTranslation: string
  audioUrl?: string
  status: 'in_progress' | 'error' | 'active' | 'deleted' | 'archived' | 'is_existed' | string
  isFavorite?: boolean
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
    const response = await axios.get<ApiResponse<Flashcard[] | { data: Flashcard[]; total: number }>>(
      '/dashboard/flashcards',
      { params: { page, limit, ...filters } }
    )

    const result = response.data.data
    // If the API returns an array directly
    if (Array.isArray(result)) {
      return {
        data: result,
        total: result.length
      }
    }
    // If the API returns object with data and total
    return result
  },

  getById: async (flashcardId: string) => {
    const response = await axios.get<ApiResponse<Flashcard>>(
      `/dashboard/flashcards/${flashcardId}`
    )
    return response.data.data
  },

  listReports: async (page = 1, limit = 20, isAdminChecked = false) => {
    const response = await axios.get<ApiResponse<FlashcardReport[] | { data: FlashcardReport[]; total: number }>>(
      '/dashboard/flashcards/reports',
      { params: { page, limit, isAdminChecked } }
    )

    const result = response.data.data
    // If the API returns an array directly
    if (Array.isArray(result)) {
      return {
        data: result,
        total: result.length
      }
    }
    // If the API returns object with data and total
    return result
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

  deleteBulk: async (flashcardIds: string[]) => {
    const response = await axios.delete('/dashboard/flashcards', { data: { flashcardIds } })
    return response.data
  },
}
