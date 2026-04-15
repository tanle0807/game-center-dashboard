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
import { Badge } from '@/components/Badge'
import { TrendingUp, Users, BookOpen, CreditCard, Calendar, Activity, Zap, Headphones } from 'lucide-react'

type DateRange = 7 | 30 | 90

const formatValue = (val: any): any => {
  if (val === null || val === undefined) return 0
  if (typeof val === 'object') {
    if ('count' in val) return val.count
    if ('value' in val) return val.value
    if ('total' in val) return val.total
    
    // Fallback: try to find the first numeric property
    const numericFallback = Object.values(val).find(v => typeof v === 'number')
    if (typeof numericFallback === 'number') return numericFallback
    
    // Last resort: stringify it so React doesn't crash on object rendering
    return JSON.stringify(val)
  }
  return val
}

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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full" />
          <p className="text-gray-500 font-medium anim-pulse">Gathering insights...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-2 font-medium">Real-time performance monitoring and user growth insights.</p>
        </div>
        
        <div className="inline-flex bg-gray-100 p-1.5 rounded-2xl shadow-inner self-start">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              onClick={() => setDateRange(days as DateRange)}
              className={cn(
                'px-6 py-2 rounded-xl text-sm font-bold transition-all duration-200',
                dateRange === days
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              )}
            >
              Last {days}D
            </button>
          ))}
        </div>
      </div>

      {/* Primary Metrics Grid */}
      {overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <PremiumMetricCard 
            label="Total Community" 
            value={formatValue(overview.totalUsers)} 
            icon={<Users className="w-5 h-5" />} 
            color="blue"
            description="All registered users"
          />
          <PremiumMetricCard 
            label="Flashcard Vault" 
            value={formatValue(overview.totalFlashcards)} 
            icon={<BookOpen className="w-5 h-5" />} 
            color="indigo"
            description="Knowledge bits created"
          />
          <PremiumMetricCard 
            label="Premium Pulse" 
            value={formatValue(overview.activeSubscribers)} 
            icon={<CreditCard className="w-5 h-5" />} 
            color="emerald"
            description="Active paid users"
          />
          <PremiumMetricCard 
            label="Daily Velocity" 
            value={formatValue(overview.newSignupsToday)} 
            icon={<TrendingUp className="w-5 h-5" />} 
            color="amber"
            description="New signups discovered today"
          />
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* User Growth Table - Spans 2 cols */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Activity className="w-5 h-5 text-blue-500" />
            <h2 className="text-xl font-bold text-gray-800">Growth Velocity</h2>
          </div>
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                  <th className="px-8 py-5 text-right text-xs font-bold text-gray-400 uppercase tracking-widest">Growth</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(Array.isArray(userGrowth) ? userGrowth : []).slice(0, 10).map((item: UserGrowthData, idx: number) => (
                  <tr key={idx} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-4 font-semibold text-gray-700">
                      {new Date(item.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-8 py-4 text-right">
                      <Badge variant="info">+{formatValue(item.count)} users</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Subscription Distribution */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-gray-800">Revenue Mix</h2>
          </div>
          <div className="space-y-6">
            {(Array.isArray(subscriptionStats) ? subscriptionStats : []).map((stat: SubscriptionStatsData, idx: number) => (
              <div key={idx} className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-6">
                   <h3 className="text-lg font-extrabold text-gray-900 group-hover:text-blue-600 transition-colors">{formatValue(stat.plan)}</h3>
                   <Badge variant={stat.plan.toLowerCase() === 'free' ? 'default' : 'success'}>Plan</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-3xl font-black text-gray-900">{formatValue(stat.activeCount).toLocaleString()}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Subs</p>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-3xl font-black text-emerald-600">${formatValue(stat.revenue).toLocaleString()}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Revenue</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Engagement & Secondary Metrics */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 px-1">
          <Activity className="w-5 h-5 text-indigo-500" />
          <h2 className="text-xl font-bold text-gray-800">Engagement Metrics</h2>
        </div>
        {engagement && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <CompactMetricCard label="DAU" value={formatValue(engagement?.dau)} icon={<Activity className="w-4 h-4" />} color="blue" />
            <CompactMetricCard label="MAU" value={formatValue(engagement?.mau)} icon={<Users className="w-4 h-4" />} color="indigo" />
            <CompactMetricCard label="Flashcards / User" value={Number(formatValue(engagement?.avgFlashcardsPerUser) || 0).toFixed(1)} icon={<BookOpen className="w-4 h-4" />} color="amber" />
            <CompactMetricCard label="Audio Mins" value={formatValue(engagement?.audioUsage)} icon={<Headphones className="w-4 h-4" />} color="emerald" />
          </div>
        )}
      </div>

      {/* Performance Health */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <TrendingUp className="w-5 h-5 text-rose-500" />
          <h2 className="text-xl font-bold text-gray-800">Flashcard Precision</h2>
        </div>
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
           <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Session Date</th>
                  <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Error Vector</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(Array.isArray(flashcardStats) ? flashcardStats : []).slice(0, 10).map((item: FlashcardStatsData, idx: number) => (
                  <tr key={idx} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-5 font-semibold text-gray-700">
                      {new Date(item.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-6">
                        <div className="w-48 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              'h-full transition-all duration-500 ease-out',
                              item.errorRate < 10
                                ? 'bg-emerald-500'
                                : item.errorRate < 30
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                            )}
                            style={{ width: `${Math.max(item.errorRate, 5)}%` }}
                          />
                        </div>
                        <span className="text-sm font-black text-gray-900 w-16 text-right tabular-nums">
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
    </div>
  )
}

function PremiumMetricCard({ label, value, icon, color, description }: { label: string; value: string | number; icon: React.ReactNode; color: string; description: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  }

  return (
    <div className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300 group">
      <div className="flex items-center justify-between mb-8">
        <div className={cn("p-4 rounded-2xl transition-transform group-hover:scale-110 duration-300", colorClasses[color])}>
           {icon}
        </div>
      </div>
      <div className="space-y-1">
        <h3 className="text-4xl font-black text-gray-900 tracking-tight">
          {(() => {
            const formatted = formatValue(value);
            return typeof formatted === 'number' ? formatted.toLocaleString() : String(formatted ?? '');
          })()}
        </h3>
        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">{label}</p>
        <p className="text-xs text-gray-300 font-medium mt-2">{description}</p>
      </div>
    </div>
  )
}

function CompactMetricCard({ label, value, icon, color }: { label: string; value: string | number; icon: React.ReactNode; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'text-blue-500',
    indigo: 'text-indigo-500',
    emerald: 'text-emerald-500',
    amber: 'text-amber-500',
  }

  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 flex items-center gap-5 shadow-sm">
      <div className={cn("p-3 rounded-xl bg-gray-50", colorClasses[color])}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-xl font-black text-gray-900 tabular-nums">
           {(() => {
             const formatted = formatValue(value);
             return typeof formatted === 'number' ? formatted.toLocaleString() : String(formatted ?? '');
           })()}
        </p>
      </div>
    </div>
  )
}
