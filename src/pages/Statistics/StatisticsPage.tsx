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
import { 
  TrendingUp, Users, BookOpen, CreditCard, Calendar, Activity, 
  Zap, Headphones, Trash2, ShieldAlert, Archive, CheckCircle2, Clock, XCircle 
} from 'lucide-react'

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
      {/* Comprehensive Overview - Grouped View */}
      {overview && (
        <div className="space-y-12">
          {/* User Ecosystem - Grouped Card */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 px-1">
              <Users className="w-5 h-5 text-blue-500" />
              <h2 className="text-xl font-bold text-gray-800 uppercase tracking-tight">User Insights</h2>
            </div>
            
            <div className="bg-white rounded-[2.5rem] border border-gray-100 p-10 shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col xl:flex-row gap-12 items-center">
              <div className="flex-shrink-0 text-center xl:text-left space-y-4 xl:border-r xl:border-gray-100 xl:pr-16">
                <div className="inline-flex p-5 rounded-3xl bg-blue-50 text-blue-600 mb-2">
                  <Users className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Total Community</p>
                  <p className="text-7xl font-black text-gray-900 tabular-nums leading-none">
                    {overview.users.total.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-3 flex items-center justify-center xl:justify-start gap-2">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Registered Accounts
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-10 flex-grow w-full">
                <div className="space-y-2">
                  <p className="text-4xl font-black text-gray-900 tabular-nums">{overview.users.active.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> Active
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-4xl font-black text-gray-900 tabular-nums">{overview.users.activeSubscribers.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" /> Subscribers
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-4xl font-black text-rose-600 tabular-nums">{overview.users.suspended.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" /> Suspended
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-4xl font-black text-gray-400 tabular-nums">{overview.users.deleted.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Trash2 className="w-3 h-3" /> Deleted
                  </p>
                </div>
                
                {/* Growth Metrics */}
                <div className="space-y-2">
                   <p className="text-4xl font-black text-amber-500 tabular-nums">{overview.newUsersToday.toLocaleString()}</p>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                     <Zap className="w-3 h-3" /> Today
                   </p>
                </div>
                <div className="space-y-2">
                   <p className="text-4xl font-black text-blue-500 tabular-nums">{overview.newUsersThisWeek.toLocaleString()}</p>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                     <Calendar className="w-3 h-3" /> This Week
                   </p>
                </div>
                <div className="space-y-2">
                   <p className="text-4xl font-black text-indigo-500 tabular-nums">{overview.newUsersThisMonth.toLocaleString()}</p>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                     <TrendingUp className="w-3 h-3" /> This Month
                   </p>
                </div>
              </div>
            </div>
          </div>

          {/* Flashcard Ecosystem - Grouped Card */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 px-1">
              <BookOpen className="w-5 h-5 text-indigo-500" />
              <h2 className="text-xl font-bold text-gray-800 uppercase tracking-tight">Flashcard Ecosystem</h2>
            </div>
            
            <div className="bg-white rounded-[2.5rem] border border-gray-100 p-10 shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col xl:flex-row gap-12 items-center">
              <div className="flex-shrink-0 text-center xl:text-left space-y-4 xl:border-r xl:border-gray-100 xl:pr-16">
                <div className="inline-flex p-5 rounded-3xl bg-indigo-50 text-indigo-600 mb-2">
                  <BookOpen className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Knowledge Vault</p>
                  <p className="text-7xl font-black text-gray-900 tabular-nums leading-none">
                    {overview.flashcards.total.toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-3">Total Cards Created</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-12 gap-y-10 flex-grow w-full">
                <div className="space-y-2">
                  <p className="text-4xl font-black text-gray-900 tabular-nums">{overview.flashcards.active.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Active
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-4xl font-black text-amber-500 tabular-nums">{overview.flashcards.inProgress.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Clock className="w-3 h-3" /> In Progress
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-4xl font-black text-rose-500 tabular-nums">{overview.flashcards.error.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <XCircle className="w-3 h-3" /> Errors
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-4xl font-black text-blue-500 tabular-nums">{overview.flashcards.archived.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Archive className="w-3 h-3" /> Archived
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-4xl font-black text-gray-400 tabular-nums">{overview.flashcards.deleted.toLocaleString()}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Trash2 className="w-3 h-3" /> Deleted
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="space-y-8 pt-4 border-t border-gray-100 text-center">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">Analytics Insights</h1>
          <p className="text-gray-500 mt-2 font-medium">Real-time performance monitoring and user growth insights.</p>
        </div>
        
        <div className="flex justify-center">
          <div className="inline-flex bg-gray-100 p-1.5 rounded-2xl shadow-inner">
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
      </div>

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

function CompactMetricCard({ label, value, icon, color }: { label: string; value: string | number; icon: React.ReactNode; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'text-blue-500',
    indigo: 'text-indigo-500',
    emerald: 'text-emerald-500',
    amber: 'text-amber-500',
    rose: 'text-rose-500',
  }

  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        <div className={cn("p-3 rounded-2xl bg-gray-50", colorClasses[color])}>
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</p>
          <p className="text-2xl font-black text-gray-900 tabular-nums leading-none mt-1">
             {(() => {
               const formatted = formatValue(value);
               return typeof formatted === 'number' ? formatted.toLocaleString() : String(formatted ?? '');
             })()}
          </p>
        </div>
      </div>
      <div className="w-12 h-1 bg-gray-50 rounded-full overflow-hidden">
        <div className={cn("h-full transition-all duration-1000", colorClasses[color].replace('text-', 'bg-'))} style={{ width: '60%' }} />
      </div>
    </div>
  )
}
