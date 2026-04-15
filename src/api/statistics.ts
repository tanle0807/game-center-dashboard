import axios from './axios'
import { ApiResponse } from '@/types'

export interface Overview {
  users: {
    total: number
    active: number
    suspended: number
    deleted: number
    activeSubscribers: number
  }
  flashcards: {
    total: number
    active: number
    inProgress: number
    error: number
    archived: number
    deleted: number
  }
  newUsersToday: number
  newUsersThisWeek: number
  newUsersThisMonth: number
}

export interface UserGrowthData {
  date: string
  count: number
}

export interface FlashcardStatsData {
  date: string
  created: number
  errorRate: number
}

export interface SubscriptionStatsData {
  plan: string
  activeCount: number
  revenue: number
}

export interface EngagementStats {
  dau: number
  mau: number
  avgFlashcardsPerUser: number
  audioUsage: number
}

export const statisticsApi = {
  getOverview: async () => {
    const response = await axios.get<ApiResponse<Overview>>(
      '/dashboard/statistics/overview'
    )
    return response.data.data
  },

  getUserGrowth: async (days: 7 | 30 | 90 = 30) => {
    const response = await axios.get<ApiResponse<UserGrowthData[]>>(
      '/dashboard/statistics/user-growth',
      { params: { days } }
    )
    return response.data.data
  },

  getFlashcardStats: async (days: 7 | 30 | 90 = 30) => {
    const response = await axios.get<ApiResponse<FlashcardStatsData[]>>(
      '/dashboard/statistics/flashcard-stats',
      { params: { days } }
    )
    return response.data.data
  },

  getSubscriptionStats: async () => {
    const response = await axios.get<ApiResponse<SubscriptionStatsData[]>>(
      '/dashboard/statistics/subscription-stats'
    )
    return response.data.data
  },

  getEngagement: async () => {
    const response = await axios.get<ApiResponse<EngagementStats>>(
      '/dashboard/statistics/engagement'
    )
    return response.data.data
  },
}
