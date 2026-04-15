import { useMutation } from '@tanstack/react-query'
import {
  notificationsApi,
  BroadcastNotificationRequest,
  SendToUserRequest,
  SendToFilterRequest,
} from '@/api'

// Broadcast notification to all users
export function useBroadcastNotification() {
  return useMutation({
    mutationFn: async (data: BroadcastNotificationRequest) => {
      return await notificationsApi.broadcast(data)
    },
  })
}

// Send notification to specific user
export function useSendToUser() {
  return useMutation({
    mutationFn: async (data: SendToUserRequest) => {
      return await notificationsApi.sendToUser(data)
    },
  })
}

// Send notification to filtered users
export function useSendToFilter() {
  return useMutation({
    mutationFn: async (data: SendToFilterRequest) => {
      return await notificationsApi.sendToFilter(data)
    },
  })
}
