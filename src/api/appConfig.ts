import axios from './axios'
import { ApiResponse } from '@/types'

export interface AppConfig {
  minVersion: string
  latestVersion: string
  forceUpdate: boolean
  updateMessage?: string
  iosUrl?: string
  androidUrl?: string
  reviewVersion?: string
}

export interface UpdateAppConfigRequest {
  minVersion?: string
  latestVersion?: string
  forceUpdate?: boolean
  updateMessage?: string
  iosUrl?: string
  androidUrl?: string
  reviewVersion?: string
}

export const appConfigApi = {
  get: async () => {
    const response = await axios.get<ApiResponse<AppConfig>>(
      '/dashboard/app-config'
    )
    return response.data.data
  },

  update: async (data: UpdateAppConfigRequest) => {
    const response = await axios.patch<ApiResponse<AppConfig>>(
      '/dashboard/app-config',
      data
    )
    return response.data.data
  },
}
