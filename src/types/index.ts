// API Response types
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

// Auth types
export interface User {
  id: string
  email: string
  name: string
  role: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}
