import { useState } from 'react'
import {
  useOverview,
  useUserGrowth,
  useFlashcardStats,
  useSubscriptionStats,
  useEngagement,
} from '@/hooks/useStatistics'
import { UserGrowthData, FlashcardStatsData, SubscriptionStatsData } from '@/api'
import { cn } from '@/lib/utils'

type DateRange = 7 | 30 | 90

export default function StatisticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>(30)

  const { data: overview, isLoading: overviewLoading } = useOverview()
  const { data: userGrowth, isLoading: userGrowthLoading } = useUserGrowth(dateRange)
  const { data: flashcardStats, isLoading: flashcardStatsLoading } = useFlashcardStats(dateRange)
  const { data: subscriptionStats, isLoading: subscriptionStatsLoading } = useSubscriptionStats()
  const { data: engagement, isLoading: engagementLoading } = useEngagement()

  const isLoading =
    overviewLoading ||
    userGrowthLoading ||
    flashcardStatsLoading ||
    subscriptionStatsLoading ||
    engagementLoading

  if (isLoading) return <div className="text-center py-8">Loading statistics...</div>

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Statistics & Analytics</h1>

      {/* Overview Metrics */}
      {overview && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <MetricCard label="Total Users" value={overview.totalUsers} />
            <MetricCard label="Total Flashcards" value={overview.totalFlashcards} />
            <MetricCard label="Active Subscribers" value={overview.activeSubscribers} />
            <MetricCard label="New Signups Today" value={overview.newSignupsToday} />
          </div>
        </div>
      )}

      {/* Date Range Selector */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Select Time Period</h2>
        <div className="flex gap-3">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              onClick={() => setDateRange(days as DateRange)}
              className={cn(
                'px-4 py-2 rounded-lg font-medium transition-colors',
                dateRange === days
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              )}
            >
              Last {days} Days
            </button>
          ))}
        </div>
      </div>

      {/* User Growth */}
      {userGrowth && userGrowth.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">User Growth</h2>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">New Users</th>
                </tr>
              </thead>
              <tbody>
                {userGrowth.map((item: UserGrowthData, idx: number) => (
                  <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3">{new Date(item.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Flashcard Stats */}
      {flashcardStats && flashcardStats.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Flashcard Statistics</h2>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">Created</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-700">Error Rate</th>
                </tr>
              </thead>
              <tbody>
                {flashcardStats.map((item: FlashcardStatsData, idx: number) => (
                  <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3">{new Date(item.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">{item.created}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              'h-full transition-all',
                              item.errorRate < 10
                                ? 'bg-green-500'
                                : item.errorRate < 30
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                            )}
                            style={{ width: `${Math.min(item.errorRate, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-gray-600 w-12 text-right">
                          {item.errorRate.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subscription Stats */}
      {subscriptionStats && subscriptionStats.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Subscription Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subscriptionStats.map((stat: SubscriptionStatsData, idx: number) => (
              <div key={idx} className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">{stat.plan}</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{stat.activeCount}</p>
                    <p className="text-xs text-gray-600">Active subscriptions</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">${stat.revenue.toLocaleString()}</p>
                    <p className="text-xs text-gray-600">Total revenue</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Engagement Stats */}
      {engagement && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Engagement</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <MetricCard label="Daily Active Users" value={engagement.dau} />
            <MetricCard label="Monthly Active Users" value={engagement.mau} />
            <MetricCard label="Avg Flashcards/User" value={engagement.avgFlashcardsPerUser.toFixed(1)} />
            <MetricCard label="Audio Usage (mins)" value={engagement.audioUsage} />
          </div>
        </div>
      )}
    </div>
  )
}

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
    </div>
  )
}
