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

export interface UserGrowthResponse {
  series: UserGrowthData[]
}

export interface RevenueGrowthData {
  date: string
  revenue: number
  currency: string
}

export interface RevenueGrowthResponse {
  series: RevenueGrowthData[]
}

export interface FlashcardStatsData {
  date: string
  created: number
  errors: number
}

export interface FlashcardStatsResponse {
  series: FlashcardStatsData[]
  errorRate: number
}

export interface SubscriptionStatsData {
  planName: string
  activeCount: number
}

export interface RevenueData {
  currency: string
  total: number
}

export interface SubscriptionStatsResponse {
  byPlan: SubscriptionStatsData[]
  revenues: RevenueData[]
}

export interface AudioUsageData {
  model: string
  count: number
}

export interface EngagementStats {
  dau: number
  mau: number
  dauMauRatio: number
  avgFlashcardsPerUser: number
  audioUsage: AudioUsageData[]
}

export const statisticsApi = {
  getOverview: async () => {
    const response = await axios.get<ApiResponse<Overview>>(
      '/dashboard/statistics/overview'
    )
    return response.data.data
  },

  getUserGrowth: async (days: -1 | 7 | 30 | 90 = 30) => {
    const response = await axios.get<ApiResponse<UserGrowthResponse>>(
      '/dashboard/statistics/user-growth',
      { params: { days } }
    )
    return response.data.data
  },

  getRevenueGrowth: async (days: -1 | 7 | 30 | 90 = 30, currency?: string) => {
    const response = await axios.get<ApiResponse<RevenueGrowthResponse>>(
      '/dashboard/statistics/revenue-growth',
      { params: { days, ...(currency ? { currency } : {}) } }
    )
    return response.data.data
  },

  getFlashcardStats: async (days: -1 | 7 | 30 | 90 = 30) => {
    const response = await axios.get<ApiResponse<FlashcardStatsResponse>>(
      '/dashboard/statistics/flashcard-stats',
      { params: { days } }
    )
    return response.data.data
  },

  getSubscriptionStats: async (days: -1 | 7 | 30 | 90 = 30) => {
    const response = await axios.get<ApiResponse<SubscriptionStatsResponse>>(
      '/dashboard/statistics/subscription-stats',
      { params: { days } }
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
