// API Response types
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  statusCode?: number
  error?: string | null
}

// Auth types
export interface User {
  id: string
  _id?: string
  username: string
  email: string
  name?: string
  role: 'admin' | 'agent' | 'player'
  parentAgent?: string
  createdAt: string
  updatedAt: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  access_token: string
  user: User
}

// Users Management types
export interface DashboardUser {
  id: string
  _id?: string
  username: string
  email: string
  name?: string
  role: 'admin' | 'agent' | 'player'
  parentAgent?: string
  createdBy?: string
  phoneCode?: string
  phoneNumber?: string
  remark?: string
  permissions?: string[]
  createdAt: string
  updatedAt?: string
}

export interface CreateAgentRequest {
  username: string
  email: string
  password: string
  name?: string
  phoneCode?: string
  phoneNumber?: string
  remark?: string
  permissions?: string[]
}

export interface CreatePlayerRequest {
  username: string
  email: string
  password: string
  name?: string
  phoneCode?: string
  phoneNumber?: string
  remark?: string
}

export interface UpdateUserRequest {
  name?: string
  phoneCode?: string
  phoneNumber?: string
  remark?: string
  inviteCode?: string
}

export interface UpdatePermissionsRequest {
  permissions: string[]
}

export interface UserListResponse {
  data: DashboardUser[]
  total: number
}

export interface UserTreeResponse {
  id: string
  username: string
  role: string
  children?: UserTreeResponse[]
}
