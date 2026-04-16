import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSubscription } from '@/hooks/useSubscriptions'
import { DetailPageLayout, DetailSection, DetailField } from '@/components/DetailPageLayout'
import { Badge } from '@/components/Badge'
import { DataTable, Column } from '@/components/DataTable'
import { Invoice } from '@/api'
import { X } from 'lucide-react'

export default function SubscriptionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  // Handle Esc to close popup first
  useEffect(() => {
    if (!selectedInvoice) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedInvoice(null)
        e.stopImmediatePropagation()
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [selectedInvoice])

  const { data: subscription, isLoading, error } = useSubscription(id || '')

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

  if (isLoading || !subscription) return <div className="p-8 text-center">Loading subscription details...</div>

  const statusVariant =
    subscription.status === 'active' ? 'success' :
      subscription.status === 'trialing' ? 'info' :
        subscription.status === 'past_due' ? 'warning' :
          subscription.status === 'canceled' ? 'danger' : 'default'

  const formatDate = (timestamp: number | string | undefined | null) => {
    if (!timestamp) return '-'
    const date = new Date(timestamp)
    return date.toLocaleString('vi-VN')
  }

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

  const invoiceColumns: Column<Invoice>[] = [
    {
      header: 'Invoice ID',
      cell: (inv) => <span className="font-mono text-[10px] text-gray-500">{inv._id}</span>,
    },
    {
      header: 'Provider ID',
      cell: (inv) => <span className="font-mono text-[10px] text-gray-400">{inv.providerInvoiceId}</span>,
    },
    {
      header: 'Billing Reason',
      cell: (inv) => <Badge variant="success">{inv.billingReason}</Badge>,
    },
    {
      header: 'Amount',
      cell: (inv) => (
        <span className="font-bold text-blue-600">
          {formatCurrency(inv.amount, inv.currency)}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (inv) => (
        <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'pending' ? 'warning' : 'danger'}>
          {inv.status.toUpperCase()}
        </Badge>
      ),
    },
    {
      header: 'Paid At',
      cell: (inv) => formatDate(inv.paidAt),
    },
  ]

  const trans = subscription.latestTransactionInfo

  return (
    <>
      <DetailPageLayout
        title={`Subscription Detail`}
        backTo="/dashboard/subscriptions"
        headerExtra={<Badge variant={statusVariant}>{subscription.status.toUpperCase()}</Badge>}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Subscription Info */}
          <DetailSection title="Subscription Overview">
            <div className="grid grid-cols-2 gap-4">
              <DetailField label="ID">
                <span className="font-mono text-xs">{subscription._id}</span>
              </DetailField>
              <DetailField label="Provider">
                <Badge variant="info">{subscription.provider}</Badge>
              </DetailField>
              <DetailField label="Current Period Start">{formatDate(subscription.currentPeriodStart)}</DetailField>
              <DetailField label="Current Period End">{formatDate(subscription.currentPeriodEnd)}</DetailField>
              <DetailField label="Cancel At End">
                {subscription.cancelAtPeriodEnd ? (
                  <Badge variant="warning">Yes</Badge>
                ) : (
                  <Badge variant="success">No</Badge>
                )}
              </DetailField>
              {subscription.canceledAt && (
                <DetailField label="Canceled At">{formatDate(subscription.canceledAt)}</DetailField>
              )}
              <DetailField label="Apple Environment">
                <Badge variant={subscription.appleEnvironment === 'sandbox' ? 'warning' : 'info'}>
                  {subscription.appleEnvironment || 'production'}
                </Badge>
              </DetailField>
            </div>
          </DetailSection>

          {/* Client Info */}
          <DetailSection title="Client Information">
            {(() => {
              const user = subscription.userId;
              if (typeof user === 'object' && user !== null) {
                return (
                  <>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                        {user.avatarId?.name?.[0] || 'C'}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">
                          {user.avatarId?.name} {user.nicknameId?.name}
                        </div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/dashboard/clients/${user._id}`)}
                      className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      View Client Profile →
                    </button>
                  </>
                );
              }
              return (
                <div>
                  <div className="font-mono text-sm text-gray-600 mb-2">User ID: {user}</div>
                  <button
                    onClick={() => navigate(`/dashboard/clients/${user}`)}
                    className="text-sm text-blue-600 hover:text-blue-800 font-semibold"
                  >
                    View Client Profile →
                  </button>
                </div>
              );
            })()}
          </DetailSection>
        </div>

        {/* Latest Transaction Info - Showing ALL requested fields */}
        <DetailSection title="Latest Transaction Info (Apple/Store Detailed)">
          {!trans ? (
            <div className="text-gray-500 italic">No detailed transaction info available</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
              <DetailField label="Transaction ID">
                <span className="font-mono text-xs">{trans.transactionId}</span>
              </DetailField>
              <DetailField label="Original Transaction ID">
                <span className="font-mono text-xs">{trans.originalTransactionId}</span>
              </DetailField>
              <DetailField label="Web Order Line Item ID">
                <span className="font-mono text-xs text-gray-400">{trans.webOrderLineItemId || '-'}</span>
              </DetailField>
              <DetailField label="Bundle ID">{trans.bundleId}</DetailField>
              <DetailField label="Product ID">{trans.productId}</DetailField>
              <DetailField label="Group Identifier">{trans.subscriptionGroupIdentifier}</DetailField>
              <DetailField label="Purchase Date">{formatDate(trans.purchaseDate)}</DetailField>
              <DetailField label="Original Purchase Date">{formatDate(trans.originalPurchaseDate)}</DetailField>
              <DetailField label="Expires Date">{formatDate(trans.expiresDate)}</DetailField>
              <DetailField label="Quantity">{trans.quantity}</DetailField>
              <DetailField label="Type">{trans.type}</DetailField>
              <DetailField label="Ownership Type">{trans.inAppOwnershipType}</DetailField>
              <DetailField label="Environment">
                <Badge variant={trans.environment === 'Sandbox' ? 'warning' : 'info'}>{trans.environment}</Badge>
              </DetailField>
              <DetailField label="Transaction Reason">{trans.transactionReason}</DetailField>
              <DetailField label="Storefront">{trans.storefront}</DetailField>
              <DetailField label="Storefront ID">{trans.storefrontId}</DetailField>
              <DetailField label="App Transaction ID">
                <span className="font-mono text-xs text-gray-400">{trans.appTransactionId || '-'}</span>
              </DetailField>
              <DetailField label="Price (Raw)">{trans.price}</DetailField>
              <DetailField label="Currency">{trans.currency}</DetailField>
              <DetailField label="Display Price">{formatCurrency(trans.price, trans.currency)}</DetailField>
              <DetailField label="Signed Date">{formatDate(trans.signedDate)}</DetailField>

              <div className="col-span-1 md:col-span-2 lg:col-span-3 pt-2">
                <DetailField label="Device Verification">
                  <div className="text-[10px] font-mono break-all bg-gray-50 p-2 rounded border border-gray-100 text-gray-500 select-all">
                    {trans.deviceVerification}
                  </div>
                </DetailField>
              </div>
              <div className="col-span-1 md:col-span-2 lg:col-span-3">
                <DetailField label="Device Verification Nonce">
                  <span className="font-mono text-xs text-gray-400">{trans.deviceVerificationNonce}</span>
                </DetailField>
              </div>
            </div>
          )}
        </DetailSection>

        {/* Plan Details & Features - Hidden for now, will be re-enabled later */}
        {/* {subscription.planId && (
          <DetailSection title="Plan & Features">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <div className="text-lg font-bold text-gray-900 mb-2">{subscription.planId.displayName}</div>
                <div className="text-2xl font-black text-blue-600 mb-4">
                  {formatCurrency(subscription.planId.price, subscription.planId.currency)}
                </div>
                <Badge variant={subscription.planId.isActive ? 'success' : 'danger'}>
                  {subscription.planId.isActive ? 'ACTIVE PLAN' : 'INACTIVE PLAN'}
                </Badge>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Entitlements / Features</h4>
                {subscription.planFeatures && subscription.planFeatures.length > 0 ? (
                  <div className="bg-blue-50/50 rounded-lg p-3 space-y-2">
                    {subscription.planFeatures.map((feat: any) => (
                      <div key={feat._id} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 font-medium">{feat.featureKey}</span>
                        <span className="font-bold text-blue-700">{feat.featureValue}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-gray-400 italic">No specific features defined for this plan.</div>
                )}
              </div>
            </div>
          </DetailSection>
        )} */}

        {/* Invoices */}
        <DetailSection title="Invoice History">
          <DataTable
            columns={invoiceColumns}
            data={subscription.invoices || []}
            isLoading={false}
            emptyMessage="No invoices found for this subscription"
            onRowClick={(inv) => setSelectedInvoice(inv)}
          />
        </DetailSection>
      </DetailPageLayout>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white px-8 py-6 border-b flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold text-gray-900">Invoice Details</h3>
                <Badge variant={selectedInvoice.status === 'paid' ? 'success' : 'danger'}>
                  {selectedInvoice.status.toUpperCase()}
                </Badge>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-8 space-y-8">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <DetailField label="Invoice ID">
                  <span className="font-mono text-xs">{selectedInvoice._id}</span>
                </DetailField>
                <DetailField label="Provider Invoice ID">
                  <span className="font-mono text-xs">{selectedInvoice.providerInvoiceId}</span>
                </DetailField>
                <DetailField label="Billing Reason">
                  <Badge variant="success">{selectedInvoice.billingReason}</Badge>
                </DetailField>
                <DetailField label="Amount">
                  <span className="text-lg font-bold text-blue-600">{formatCurrency(selectedInvoice.amount, selectedInvoice.currency)}</span>
                </DetailField>
                <DetailField label="Currency">{selectedInvoice.currency}</DetailField>
                <DetailField label="Paid At">{formatDate(selectedInvoice.paidAt)}</DetailField>
              </div>

              <div className="border-t pt-8">
                <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Technical Technical Logs (Apple StoreKit)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                  <DetailField label="Transaction ID">
                    <span className="font-mono text-xs">{selectedInvoice.providerInvoiceId}</span>
                  </DetailField>
                  <DetailField label="Original Transaction ID">
                    <span className="font-mono text-xs">{selectedInvoice.originalTransactionId}</span>
                  </DetailField>
                  <DetailField label="Web Order Line Item ID">
                    <span className="font-mono text-xs text-gray-400">{selectedInvoice.webOrderLineItemId || '-'}</span>
                  </DetailField>
                  <DetailField label="Bundle ID">{selectedInvoice.bundleId}</DetailField>
                  <DetailField label="Product ID">{selectedInvoice.productId}</DetailField>
                  <DetailField label="Purchase Date">{formatDate(selectedInvoice.purchaseDate)}</DetailField>
                  <DetailField label="Expires Date">{formatDate(selectedInvoice.expiresDate)}</DetailField>
                  <DetailField label="Transaction Type">{selectedInvoice.transactionType}</DetailField>
                  <DetailField label="In-App Ownership Type">{selectedInvoice.inAppOwnershipType}</DetailField>
                  <DetailField label="Environment">
                    <Badge variant={selectedInvoice.environment === 'Sandbox' ? 'warning' : 'info'}>{selectedInvoice.environment}</Badge>
                  </DetailField>
                  <DetailField label="Transaction Reason">{selectedInvoice.transactionReason}</DetailField>
                  <DetailField label="Storefront">{selectedInvoice.storefront}</DetailField>
                  <DetailField label="App Transaction ID">
                    <span className="font-mono text-xs text-gray-400">{selectedInvoice.appTransactionId || '-'}</span>
                  </DetailField>
                  <DetailField label="Signed Date">{formatDate(selectedInvoice.signedDate)}</DetailField>
                </div>
              </div>

              {selectedInvoice.deviceVerification && (
                <div className="border-t pt-8">
                  <DetailField label="Device Verification Payload">
                    <div className="mt-2 text-[10px] font-mono break-all bg-gray-50 p-4 rounded-xl border border-gray-100 text-gray-500 max-h-32 overflow-y-auto">
                      {selectedInvoice.deviceVerification}
                    </div>
                  </DetailField>
                  <div className="mt-4">
                    <DetailField label="Verification Nonce">
                      <span className="font-mono text-xs text-gray-400">{selectedInvoice.deviceVerificationNonce}</span>
                    </DetailField>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-50 px-8 py-4 border-t flex justify-end">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="px-6 py-2 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
