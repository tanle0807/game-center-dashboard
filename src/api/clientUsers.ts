import axios from './axios'
import { ApiResponse } from '@/types'

export enum SubscriptionPeriod {
  MONTH = '1month',
  YEAR = '1year',
}

export interface ClientUser {
  _id: string
  email: string
  nickname?: string
  oauthProvider: 'google' | 'apple' | 'preview' | string
  oauthProviderId?: string
  status: 'active' | 'deleted' | 'suspended' | string
  isPreview: boolean
  createdAt: string
  updatedAt?: string
  deletedAt?: string | null
  avatarId?: {
    _id: string
    name: string
    url: string
    status: string
    createdAt?: string
    updatedAt?: string
  }
  nicknameId?: {
    _id: string
    name: string
    createdAt?: string
    updatedAt?: string
  }
}

export interface ClientUserDetail extends ClientUser {
  stats?: {
    totalFlashcards: number
    activeSubscription: boolean
  }
  subscription?: Subscription | null
}

export interface ClientSetting {
  _id: string
  userId: string
  dailyGoal: number
  vocabularyGoal: number
  language: string
  reminderEnabled: boolean
  dailyReminderTime: string
  appSoundEnabled: boolean
  playbackSpeed: number
  darkModeEnabled: boolean
  vibrationEnabled: boolean
  interestTopics: string[]
  timezone: string
  createdAt: string
  updatedAt: string
}

import { Subscription, Invoice } from './subscriptions'
import { Flashcard } from './flashcards'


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

  getSettings: async (userId: string) => {
    const response = await axios.get<ApiResponse<ClientSetting>>(
      `/dashboard/client-users/${userId}/settings`
    )
    return response.data.data
  },

  getSubscriptions: async (userId: string) => {
    const response = await axios.get<ApiResponse<Subscription[]>>(
      `/dashboard/client-users/${userId}/subscriptions`
    )
    return response.data.data
  },

  getInvoices: async (userId: string) => {
    const response = await axios.get<ApiResponse<Invoice[]>>(
      `/dashboard/client-users/${userId}/invoices`
    )
    return response.data.data
  },

  getFlashcards: async (userId: string, page = 1, limit = 20) => {
    const response = await axios.get<any>(
      `/dashboard/client-users/${userId}/flashcards`,
      { params: { page, limit } }
    )
    // The backend returns { success, data: [], total: number }
    return {
      data: response.data.data as Flashcard[],
      total: response.data.total as number
    }
  },

  addSubscription: async (userId: string, period: SubscriptionPeriod) => {
    const response = await axios.post<ApiResponse<Subscription>>(
      `/dashboard/client-users/${userId}/subscriptions`,
      { period }
    )
    return response.data.data
  },
}

