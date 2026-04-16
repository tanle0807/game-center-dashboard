import { useQuery } from '@tanstack/react-query'
import { statisticsApi } from '@/api'

// Get overview statistics
export function useOverview() {
  return useQuery({
    queryKey: ['statistics', 'overview'],
    queryFn: async () => {
      return await statisticsApi.getOverview()
    },
  })
}

// Get user growth data
export function useUserGrowth(days: -1 | 7 | 30 | 90 = 30) {
  return useQuery({
    queryKey: ['statistics', 'userGrowth', days],
    queryFn: async () => {
      return await statisticsApi.getUserGrowth(days)
    },
  })
}

// Get revenue growth data
export function useRevenueGrowth(days: -1 | 7 | 30 | 90 = 30, currency?: string) {
  return useQuery({
    queryKey: ['statistics', 'revenueGrowth', days, currency],
    queryFn: async () => {
      return await statisticsApi.getRevenueGrowth(days, currency)
    },
  })
}

// Get flashcard statistics
export function useFlashcardStats(days: -1 | 7 | 30 | 90 = 30) {
  return useQuery({
    queryKey: ['statistics', 'flashcardStats', days],
    queryFn: async () => {
      return await statisticsApi.getFlashcardStats(days)
    },
  })
}

// Get subscription statistics
export function useSubscriptionStats(days: -1 | 7 | 30 | 90 = 30) {
  return useQuery({
    queryKey: ['statistics', 'subscriptionStats', days],
    queryFn: async () => {
      return await statisticsApi.getSubscriptionStats(days)
    },
  })
}

// Get engagement statistics
export function useEngagement() {
  return useQuery({
    queryKey: ['statistics', 'engagement'],
    queryFn: async () => {
      return await statisticsApi.getEngagement()
    },
  })
}
