import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DataTable, Column } from '@/components/DataTable'
import { Badge } from '@/components/Badge'
import { useSubscriptions } from '@/hooks/useSubscriptions'
import { Subscription } from '@/api'

export default function SubscriptionListPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<Subscription['status'] | ''>('')
  const [envFilter, setEnvFilter] = useState<'production' | 'sandbox' | ''>('production')
  const limit = 20
  const navigate = useNavigate()

  const { data, isLoading, error } = useSubscriptions(
    page,
    limit,
    {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(envFilter ? { environment: envFilter as 'production' | 'sandbox' } : {})
    }
  )

  const subscriptions = data?.data || (Array.isArray(data) ? data : [])
  const total = data?.total || (Array.isArray(data) ? data.length : 0)
  const isInitialLoad = !data && isLoading
  const canAutoSwitch = useRef(true)

  useEffect(() => {
    // Only auto-switch on the initial entry if the default 'production' environment is empty.
    if (!isLoading && !isInitialLoad && envFilter === 'production' && total === 0 && !error && canAutoSwitch.current) {
      canAutoSwitch.current = false
      setEnvFilter('')
    }
  }, [isLoading, envFilter, total, error, isInitialLoad])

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

  const formatDateTime = (dateString: string | Date) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }) + ' ' + date.toLocaleDateString('vi-VN')
  }

  const columns: Column<Subscription>[] = [
    {
      header: 'Client',
      cell: (sub: any) => {
        const user = sub.userId
        const userId = typeof user === 'object' ? user?._id : user
        const nickname = typeof user === 'object' ? `${user?.avatarId?.name || ''} ${user?.nicknameId?.name || ''}` : userId
        const email = typeof user === 'object' ? user?.email : ''

        return (
          <div className="flex flex-col">
            <Link
              to={`/dashboard/clients/${userId}`}
              className="font-medium text-gray-900 hover:text-blue-600 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              {nickname}
            </Link>
            <span className="text-xs text-gray-500">{email}</span>
          </div>
        )
      },
    },
    {
      header: 'Transaction',
      cell: (sub) => (
        <span className="font-mono text-xs text-gray-500">
          {sub.originalTransactionId || '-'}
        </span>
      ),
    },
    {
      header: 'Environment',
      cell: (sub) => (
        <Badge variant={sub.appleEnvironment === 'sandbox' ? 'warning' : 'info'}>
          {sub.appleEnvironment || 'production'}
        </Badge>
      ),
    },
    {
      header: 'Price',
      cell: (sub) => {
        const info = sub.latestTransactionInfo
        if (!info) return '-'
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-gray-900">
              {formatCurrency(info.price, info.currency)}
            </span>
            <span className="text-[10px] text-gray-400 uppercase">{info.currency}</span>
          </div>
        )
      },
    },
    {
      header: 'Period Start',
      cell: (sub) => (
        <span className="text-sm text-gray-600">
          {formatDateTime(sub.currentPeriodStart)}
        </span>
      ),
    },
    {
      header: 'Period End',
      cell: (sub) => (
        <span className="text-sm text-gray-600">
          {formatDateTime(sub.currentPeriodEnd)}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: (sub) => {
        let variant: any = 'default'
        switch (sub.status) {
          case 'active': variant = 'success'; break
          case 'trialing': variant = 'info'; break
          case 'past_due': variant = 'warning'; break
          case 'canceled': variant = 'danger'; break
          default: variant = 'default'; break
        }
        return (
          <div className="flex flex-col gap-1 items-start">
            <Badge variant={variant}>
              {sub.status}
            </Badge>
            {sub.status === 'canceled' && sub.canceledAt && (
              <span className="text-[10px] text-red-500 italic">
                {formatDateTime(sub.canceledAt)}
              </span>
            )}
          </div>
        )
      },
    },
  ]



  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-10 flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Subscriptions</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-wrap gap-6">
        <div className="w-full sm:w-64">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Filter by Status</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              canAutoSwitch.current = false
              setStatusFilter(e.target.value as Subscription['status'] | '')
              setPage(1)
            }}
            className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="trialing">Trialing</option>
            <option value="past_due">Past Due</option>
            <option value="canceled">Canceled</option>
            <option value="unpaid">Unpaid</option>
            <option value="incomplete">Incomplete</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <div className="w-full sm:w-64">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Filter by Environment</label>
          <select
            value={envFilter}
            onChange={(e) => {
              canAutoSwitch.current = false
              setEnvFilter(e.target.value as 'production' | 'sandbox' | '')
              setPage(1)
            }}
            className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Environments</option>
            <option value="production">Production</option>
            <option value="sandbox">Sandbox</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={subscriptions as any}
        isLoading={isLoading}
        error={error ? 'Failed to load subscriptions' : null}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        onRowClick={(sub) => {
          navigate(`/dashboard/subscriptions/${sub._id}`)
        }}
        emptyMessage="No subscriptions found"
      />
    </div>
  )
}
