import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  CreateAgentRequest,
  CreatePlayerRequest,
  UpdateUserRequest,
  UpdatePermissionsRequest,
} from '@/types'
import { usersApi } from '@/api'

// List users
export function useUsers(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['users', page, limit],
    queryFn: async () => {
      return await usersApi.list(page, limit)
    },
  })
}

// Get user by ID
export function useUser(userId: string) {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      return await usersApi.getById(userId)
    },
    enabled: !!userId,
  })
}

// Get user subtree
export function useUserTree() {
  return useQuery({
    queryKey: ['userTree'],
    queryFn: async () => {
      return await usersApi.getTree()
    },
  })
}

// Create agent user
export function useCreateAgent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateAgentRequest) => {
      return await usersApi.createAgent(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['userTree'] })
    },
  })
}

// Create player user
export function useCreatePlayer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreatePlayerRequest) => {
      return await usersApi.createPlayer(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['userTree'] })
    },
  })
}

// Update user
export function useUpdateUser(userId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateUserRequest) => {
      return await usersApi.update(userId, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', userId] })
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// Delete user
export function useDeleteUser(userId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      return await usersApi.delete(userId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['userTree'] })
    },
  })
}

// Update user permissions
export function useUpdateUserPermissions(userId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdatePermissionsRequest) => {
      return await usersApi.updatePermissions(userId, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user', userId] })
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}
