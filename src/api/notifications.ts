import axios from './axios'
import { ApiResponse } from '@/types'

export interface NotificationPayload {
  title: string
  body: string
  data?: Record<string, any>
}

export interface BroadcastNotificationRequest extends NotificationPayload {}

export interface SendToUserRequest extends NotificationPayload {
  userId: string
}

export interface SendToFilterRequest extends NotificationPayload {
  platform?: 'ios' | 'android' | 'web'
  hasActiveSubscription?: boolean
}

export const notificationsApi = {
  broadcast: async (data: BroadcastNotificationRequest) => {
    const response = await axios.post<ApiResponse<{ sentCount: number }>>(
      '/dashboard/notifications/broadcast',
      data
    )
    return response.data.data
  },

  sendToUser: async (data: SendToUserRequest) => {
    const response = await axios.post<ApiResponse<{ sent: boolean }>>(
      '/dashboard/notifications/send-to-user',
      data
    )
    return response.data.data
  },

  sendToFilter: async (data: SendToFilterRequest) => {
    const response = await axios.post<ApiResponse<{ sentCount: number }>>(
      '/dashboard/notifications/send-to-filter',
      data
    )
    return response.data.data
  },
}
