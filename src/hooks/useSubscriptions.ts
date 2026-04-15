import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  subscriptionsApi,
  PlanFeature,
  Subscription,
  Invoice,
  CreatePlanRequest,
  UpdatePlanRequest,
} from '@/api'

// List all plans
export function usePlans() {
  return useQuery({
    queryKey: ['plans'],
    queryFn: async () => {
      return await subscriptionsApi.listPlans()
    },
  })
}

// Create plan mutation
export function useCreatePlan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreatePlanRequest) => {
      return await subscriptionsApi.createPlan(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] })
    },
  })
}

// Update plan mutation
export function useUpdatePlan(planId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdatePlanRequest) => {
      return await subscriptionsApi.updatePlan(planId, data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] })
    },
  })
}

// Delete plan mutation
export function useDeletePlan(planId?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id?: string) => {
      const idToDelete = id || planId
      if (!idToDelete) throw new Error('No plan ID provided')
      return await subscriptionsApi.deletePlan(idToDelete)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plans'] })
    },
  })
}

// Get plan features
export function usePlanFeatures(planId: string) {
  return useQuery({
    queryKey: ['planFeatures', planId],
    queryFn: async () => {
      return await subscriptionsApi.getPlanFeatures(planId)
    },
    enabled: !!planId,
  })
}

// Update plan features mutation
export function useUpsertPlanFeatures(planId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (features: Partial<PlanFeature>[]) => {
      return await subscriptionsApi.upsertPlanFeatures(planId, features)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planFeatures', planId] })
    },
  })
}

// Update a single plan feature value
export function useUpdatePlanFeature(planId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ featureId, featureValue }: { featureId: string; featureValue: number }) => {
      return await subscriptionsApi.updatePlanFeature(featureId, featureValue)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planFeatures', planId] })
      queryClient.invalidateQueries({ queryKey: ['plans'] })
    },
  })
}


// List subscriptions
export function useSubscriptions(
  page = 1,
  limit = 20,
  filters?: { status?: Subscription['status']; userId?: string; planId?: string; environment?: 'production' | 'sandbox' }
) {
  return useQuery({
    queryKey: ['subscriptions', page, limit, filters],
    queryFn: async () => {
      return await subscriptionsApi.listSubscriptions(page, limit, filters)
    },
  })
}

// List invoices
export function useInvoices(
  page = 1,
  limit = 20,
  filters?: { status?: Invoice['status']; subscriptionId?: string }
) {
  return useQuery({
    queryKey: ['invoices', page, limit, filters],
    queryFn: async () => {
      return await subscriptionsApi.listInvoices(page, limit, filters)
    },
  })
}

// Get single subscription
export function useSubscription(id: string) {
  return useQuery({
    queryKey: ['subscription', id],
    queryFn: async () => {
      if (!id) throw new Error('No subscription ID provided')
      return await subscriptionsApi.getSubscription(id)
    },
    enabled: !!id,
  })
}
