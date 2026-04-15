import { useParams, useNavigate } from 'react-router-dom'
import { useSubscription } from '@/hooks/useSubscriptions'
import { DetailPageLayout, DetailSection, DetailField, ActionsCard } from '@/components/DetailPageLayout'
import { Badge } from '@/components/Badge'
import { Link } from 'react-router-dom'

export default function SubscriptionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: sub, isLoading, error } = useSubscription(id || '')

  if (!id) return <div className="p-8 text-red-600">Invalid subscription ID</div>

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error loading subscription details
        </div>
      </div>
    )
  }

  if (isLoading || !sub) return <div className="p-8 text-center">Loading subscription details...</div>

  const formatCurrency = (amount: number, currency: string) => {
    let displayAmount = amount
    if (currency === 'VND' && amount > 1000000) {
      displayAmount = amount / 1000
    }
    
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: currency,
    }).format(displayAmount)
  }

  let statusVariant: any = 'default'
  switch (sub.status) {
    case 'active': statusVariant = 'success'; break
    case 'trialing': statusVariant = 'info'; break
    case 'past_due': statusVariant = 'warning'; break
    case 'canceled': statusVariant = 'danger'; break
    default: statusVariant = 'default'; break
  }

  return (
    <DetailPageLayout
      title="Subscription Detail"
      backTo="/dashboard/subscriptions"
      headerExtra={<Badge variant={statusVariant}>{sub.status}</Badge>}
      actions={
        <ActionsCard
          footer={
            <>
              <p>Created: {new Date(sub.createdAt).toLocaleString()}</p>
              <p>Updated: {new Date(sub.updatedAt).toLocaleString()}</p>
            </>
          }
        >
          <button
            onClick={() => {/* Implement refresh or sync if needed */}}
            className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
          >
            Refresh Status
          </button>
        </ActionsCard>
      }
    >
      <DetailSection title="Subscription Information">
        <div className="grid grid-cols-2 gap-6">
          <DetailField label="Subscription ID">
            <span className="font-mono text-sm">{sub._id}</span>
          </DetailField>
          <DetailField label="Provider">
            <span className="capitalize">{sub.provider}</span>
          </DetailField>
          <DetailField label="Provider Reference ID">
            <span className="font-mono text-sm">{sub.providerRefId}</span>
          </DetailField>
          <DetailField label="Original Transaction ID">
            <span className="font-mono text-sm">{sub.latestTransactionInfo?.originalTransactionId || '-'}</span>
          </DetailField>
          <DetailField label="Status">
            <Badge variant={statusVariant}>{sub.status}</Badge>
          </DetailField>
          <DetailField label="Environment">
            <Badge variant={sub.appleEnvironment === 'sandbox' ? 'warning' : 'info'}>
              {sub.appleEnvironment || 'production'}
            </Badge>
          </DetailField>
        </div>
      </DetailSection>

      <DetailSection title="User & Plan">
        <div className="grid grid-cols-2 gap-6">
          <DetailField label="User">
            <Link 
              to={`/dashboard/users/${sub.userId?._id}`}
              className="text-blue-600 hover:underline font-medium"
            >
              {sub.userId?.avatarId?.name} {sub.userId?.nicknameId?.name} ({sub.userId?.email})
            </Link>
          </DetailField>
          <DetailField label="Plan">
            <span className="font-semibold text-gray-900 capitalize">{sub.planId?.displayName || sub.planId?.name}</span>
          </DetailField>
          <DetailField label="Period Start">
            {new Date(sub.currentPeriodStart).toLocaleString('vi-VN')}
          </DetailField>
          <DetailField label="Period End">
            <div className="flex items-center gap-2">
              {new Date(sub.currentPeriodEnd).toLocaleString('vi-VN')}
              {sub.cancelAtPeriodEnd && (
                <Badge variant="warning">Cancels at end</Badge>
              )}
            </div>
          </DetailField>
          {sub.canceledAt && (
            <DetailField label="Canceled At">
              <span className="text-red-600">{new Date(sub.canceledAt).toLocaleString('vi-VN')}</span>
            </DetailField>
          )}
        </div>
      </DetailSection>

      {sub.latestTransactionInfo && (
        <DetailSection title="Latest Transaction Info">
          <div className="grid grid-cols-2 gap-6">
            <DetailField label="Transaction ID">
              <span className="font-mono text-sm">{sub.latestTransactionInfo.transactionId}</span>
            </DetailField>
            <DetailField label="Price">
              <span className="font-semibold text-gray-900">
                {formatCurrency(sub.latestTransactionInfo.price, sub.latestTransactionInfo.currency)}
              </span>
            </DetailField>
            <DetailField label="Purchase Date">
              {new Date(sub.latestTransactionInfo.purchaseDate).toLocaleString('vi-VN')}
            </DetailField>
            <DetailField label="Expires Date">
              {new Date(sub.latestTransactionInfo.expiresDate).toLocaleString('vi-VN')}
            </DetailField>
            <DetailField label="Storefront">
              {sub.latestTransactionInfo.storefront} ({sub.latestTransactionInfo.storefrontId})
            </DetailField>
            <DetailField label="Product ID">
              <span className="font-mono text-xs">{sub.latestTransactionInfo.productId}</span>
            </DetailField>
          </div>
        </DetailSection>
      )}

      {sub.planFeatures && sub.planFeatures.length > 0 && (
        <DetailSection title="Plan Features">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {sub.planFeatures.map((feat) => (
              <div key={feat.featureKey} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <span className="text-xs font-semibold text-gray-500 uppercase block mb-1">
                  {feat.featureKey.replace(/([A-Z])/g, ' $1')}
                </span>
                <span className="text-lg font-bold text-gray-900">{feat.featureValue}</span>
              </div>
            ))}
          </div>
        </DetailSection>
      )}
    </DetailPageLayout>
  )
}
