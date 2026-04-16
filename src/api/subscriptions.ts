
import axios from './axios'
import { ApiResponse } from '@/types'

export interface Plan {
  _id: string
  name: 'free' | 'premium'
  displayName: string
  price: number
  currency: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface PlanFeature {
  _id: string
  featureKey: 'maxCardsPerDay' | 'maxCardsLifetime' | 'maxUserSentencesPerCard' | 'maxAudioPerMonth'
  featureValue: number
}

export interface SubscriptionTransactionInfo {
  transactionId: string
  originalTransactionId: string
  webOrderLineItemId?: string
  bundleId?: string
  productId?: string
  subscriptionGroupIdentifier?: string
  purchaseDate: number
  originalPurchaseDate: number
  expiresDate: number
  quantity: number
  type: string
  deviceVerification?: string
  deviceVerificationNonce?: string
  inAppOwnershipType?: string
  signedDate?: number
  environment: string
  transactionReason?: string
  storefront?: string
  storefrontId?: string
  price: number
  currency: string
  appTransactionId?: string
}

export interface Subscription {
  _id: string
  userId: {
    _id: string
    email: string
    nickname?: string
    avatarId?: {
      _id: string
      name: string
      url: string
    }
    nicknameId?: {
      _id: string
      name: string
    }
  } | string
  planId: Plan
  provider: string
  providerRefId: string | null
  appleEnvironment?: string | null
  status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid' | 'incomplete' | 'expired' | string
  currentPeriodStart: string
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  canceledAt: string | null
  trialEnd: string | null
  originalTransactionId: string | null
  latestTransactionInfo?: SubscriptionTransactionInfo | null
  invoices?: Invoice[]
  planFeatures?: PlanFeature[]
  createdAt: string
  updatedAt: string
}


export interface Invoice {
  _id: string
  subscriptionId: string
  amount: number
  currency: string
  status: 'pending' | 'paid' | 'failed' | string
  providerInvoiceId: string
  billingReason: string
  paidAt: string | null
  originalTransactionId?: string | null
  webOrderLineItemId?: string | null
  bundleId?: string | null
  productId?: string | null
  subscriptionGroupIdentifier?: string | null
  purchaseDate?: string | null
  originalPurchaseDate?: string | null
  expiresDate?: string | null
  quantity?: number | null
  transactionType?: string | null
  deviceVerification?: string | null
  deviceVerificationNonce?: string | null
  inAppOwnershipType?: string | null
  signedDate?: string | null
  environment?: string | null
  transactionReason?: string | null
  storefront?: string | null
  storefrontId?: string | null
  appTransactionId?: string | null
  invoiceUrl: string
  createdAt: string
  updatedAt: string
}

export interface CreatePlanRequest {
  name: 'free' | 'premium'
  displayName: string
  price: number
  currency: string
  isActive: boolean
}

export interface UpdatePlanRequest {
  displayName?: string
  price?: number
  currency?: string
  isActive?: boolean
}

export const subscriptionsApi = {
  // Plans
  listPlans: async () => {
    const response = await axios.get<ApiResponse<Plan[]>>(
      '/dashboard/subscriptions/plans'
    )
    return response.data.data
  },

  createPlan: async (data: CreatePlanRequest) => {
    const response = await axios.post<ApiResponse<Plan>>(
      '/dashboard/subscriptions/plans',
      data
    )
    return response.data.data
  },

  updatePlan: async (planId: string, data: UpdatePlanRequest) => {
    const response = await axios.patch<ApiResponse<Plan>>(
      `/dashboard/subscriptions/plans/${planId}`,
      data
    )
    return response.data.data
  },

  deletePlan: async (planId: string) => {
    await axios.delete(`/dashboard/subscriptions/plans/${planId}`)
  },

  getPlanFeatures: async (planId: string) => {
    const response = await axios.get<ApiResponse<PlanFeature[]>>(
      `/dashboard/subscriptions/plans/${planId}/features`
    )
    return response.data.data
  },

  upsertPlanFeatures: async (planId: string, features: Partial<PlanFeature>[]) => {
    const response = await axios.put<ApiResponse<PlanFeature[]>>(
      `/dashboard/subscriptions/plans/${planId}/features`,
      { features }
    )
    return response.data.data
  },

  updatePlanFeature: async (featureId: string, featureValue: number) => {
    const response = await axios.patch<ApiResponse<PlanFeature>>(
      `/dashboard/subscriptions/features/${featureId}`,
      { featureValue }
    )
    return response.data.data
  },

  // Subscriptions
  listSubscriptions: async (
    page = 1,
    limit = 20,
    filters?: {
      status?: Subscription['status']
      userId?: string
      planId?: string
      environment?: 'production' | 'sandbox'
    }
  ) => {
    const response = await axios.get<ApiResponse<Subscription[] | { data: Subscription[]; total: number }>>(
      '/dashboard/subscriptions',
      { params: { page, limit, ...filters } }
    )
    const result = response.data.data
    if (Array.isArray(result)) {
      return {
        data: result,
        total: result.length,
      }
    }
    return result
  },

  getSubscription: async (id: string) => {
    const response = await axios.get<ApiResponse<Subscription>>(
      `/dashboard/subscriptions/${id}`
    )
    return response.data.data
  },

  // Invoices
  listInvoices: async (
    page = 1,
    limit = 20,
    filters?: {
      status?: Invoice['status']
      subscriptionId?: string
    }
  ) => {
    const response = await axios.get<ApiResponse<Invoice[] | { data: Invoice[]; total: number }>>(
      '/dashboard/subscriptions/invoices',
      { params: { page, limit, ...filters } }
    )
    const result = response.data.data
    if (Array.isArray(result)) {
      return {
        data: result,
        total: result.length,
      }
    }
    return result
  },
}

