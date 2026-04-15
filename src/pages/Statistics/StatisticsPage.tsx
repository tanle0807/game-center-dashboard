import { useState } from 'react'
import {
  useOverview,
  useUserGrowth,
  useRevenueGrowth,
  useFlashcardStats,
  useSubscriptionStats,
  useEngagement,
} from '@/hooks/useStatistics'
import { UserGrowthData, UserGrowthResponse, FlashcardStatsData, SubscriptionStatsData } from '@/api'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/Badge'
import {
  TrendingUp, Users, BookOpen, CreditCard, Calendar, Activity,
  Zap, Headphones, Trash2, ShieldAlert, Archive, CheckCircle2, Clock, XCircle
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts'

type DateRange = -1 | 7 | 30 | 90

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
  const { data: userGrowth, isFetching: userGrowthFetching } = useUserGrowth(dateRange)
  const { data: revenueGrowth, isFetching: revenueGrowthFetching } = useRevenueGrowth(dateRange)
  const { data: flashcardStats, isFetching: flashcardStatsFetching } = useFlashcardStats(dateRange)
  const { data: subscriptionStats, isLoading: subscriptionStatsLoading } = useSubscriptionStats(-1)
  const { data: engagement, isLoading: engagementLoading } = useEngagement()

  const isInitialLoading =
    overviewLoading ||
    subscriptionStatsLoading ||
    engagementLoading

  if (isInitialLoading) {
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
      {/* Subscription Distribution */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold text-gray-800">Revenue Mix</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Total Revenue Card */}
          {(subscriptionStats?.revenues || []).length > 0 && (
            <div className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-emerald-50/50 rounded-full blur-3xl group-hover:bg-emerald-100/50 transition-colors duration-700" />

              <div className="flex justify-between items-center mb-6 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-50 rounded-xl">
                    <CreditCard className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-extrabold text-gray-900">Total Revenue</h3>
                </div>
              </div>

              <div className="space-y-4 relative z-10">
                {(subscriptionStats?.revenues || []).map((rev, idx) => {
                  const isVnd = rev.currency.toUpperCase() === 'VND';
                  const displayTotal = isVnd ? rev.total / 1000 : rev.total;
                  const displayCurrency = isVnd ? 'VND' : rev.currency;

                  return (
                    <div key={idx} className="flex justify-between items-end border-b border-gray-50 last:border-0 pb-4 last:pb-0">
                      <p className="text-4xl font-black text-gray-900 tabular-nums leading-none tracking-tight">
                        {displayTotal.toLocaleString()}
                      </p>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                        {displayCurrency}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(subscriptionStats?.byPlan || []).map((stat: SubscriptionStatsData, idx: number) => (
            <div key={idx} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all group">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-extrabold text-gray-900 group-hover:text-amber-600 transition-colors">{stat.planName}</h3>
                <Badge variant={stat.planName.toLowerCase() === 'free' ? 'default' : 'success'}>Plan</Badge>
              </div>
              <div className="flex items-end justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider leading-none">Active Subs</p>
                  <p className="text-3xl font-black text-gray-900 tabular-nums leading-none">{stat.activeCount.toLocaleString()}</p>
                </div>
                <div className="w-16 h-1 bg-gray-50 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400" style={{ width: '45%' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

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

                {/* Engagement Metrics */}
                {engagement && (
                  <>
                    <div className="space-y-2">
                      <p className="text-4xl font-black text-gray-900 tabular-nums">
                        {(() => {
                          const val = formatValue(engagement?.dau);
                          return typeof val === 'number' ? val.toLocaleString() : String(val ?? 0);
                        })()}
                      </p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> DAU
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-4xl font-black text-gray-900 tabular-nums">
                        {(() => {
                          const val = formatValue(engagement?.mau);
                          return typeof val === 'number' ? val.toLocaleString() : String(val ?? 0);
                        })()}
                      </p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Users className="w-3 h-3 text-blue-500" /> MAU
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-4xl font-black text-gray-900 tabular-nums">
                        {(() => {
                          const val = formatValue(engagement?.avgFlashcardsPerUser);
                          return typeof val === 'number' ? val.toLocaleString() : String(val ?? 0);
                        })()}
                      </p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <BookOpen className="w-3 h-3 text-amber-500" /> Flashcards / User
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-4xl font-black text-gray-900 tabular-nums">
                        {(engagement?.audioUsage?.reduce((acc: any, curr: any) => acc + curr.count, 0) || 0).toLocaleString()}
                      </p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Headphones className="w-3 h-3 text-emerald-500" /> Audio Mins
                      </p>
                    </div>
                  </>
                )}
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
            {[-1, 7, 30, 90].map((days) => (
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
                {days === -1 ? 'All' : `Last ${days}D`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="space-y-8">
        {/* Revenue Growth Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <h2 className="text-xl font-bold text-gray-800">Revenue Growth</h2>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-50/50 px-3 py-1 rounded-full border border-emerald-100/50">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Financial</span>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 hover:shadow-xl transition-all duration-500 group relative overflow-hidden min-h-[464px]">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-50/30 rounded-full blur-3xl group-hover:bg-emerald-100/40 transition-colors duration-700" />

            {revenueGrowthFetching && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center transition-all duration-300">
                <div className="flex flex-col items-center gap-2">
                  <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
                  <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest animate-pulse">Updating Revenue...</p>
                </div>
              </div>
            )}

            <div className="h-[400px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueGrowth?.series || []} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                      <stop offset="100%" stopColor="#34d399" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                    dy={10}
                    tickFormatter={(date) => {
                      const d = new Date(date);
                      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                  />
                  <Tooltip
                    cursor={{ fill: '#f8fafc', radius: 10 }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/90 backdrop-blur-md border border-gray-100 p-4 rounded-2xl shadow-2xl space-y-1">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(label).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <div className="flex items-center gap-2">
                              <p className="text-xl font-black text-gray-900">
                                {Number(payload[0].value).toLocaleString()}
                              </p>
                              <p className="text-xs font-bold text-gray-500 uppercase">{payload[0].payload.currency}</p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="url(#revenueBarGradient)"
                    radius={[8, 8, 4, 4]}
                    barSize={dateRange === 7 ? 40 : dateRange === 30 ? 15 : dateRange === 90 ? 6 : 4}
                    animationDuration={1500}
                    animationEasing="ease-out"
                  >
                    {(revenueGrowth?.series || []).map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        className="hover:opacity-80 transition-opacity cursor-pointer"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* User Growth Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-500" />
              <h2 className="text-xl font-bold text-gray-800">Clients Growth</h2>
            </div>
            <div className="flex items-center gap-1.5 bg-blue-50/50 px-3 py-1 rounded-full border border-blue-100/50">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Live Scaling</span>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 hover:shadow-xl transition-all duration-500 group relative overflow-hidden min-h-[464px]">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-50/30 rounded-full blur-3xl group-hover:bg-blue-100/40 transition-colors duration-700" />

            {userGrowthFetching && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center transition-all duration-300">
                <div className="flex flex-col items-center gap-2">
                  <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full" />
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-widest animate-pulse">Updating Growth...</p>
                </div>
              </div>
            )}

            <div className="h-[400px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={userGrowth?.series || []} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                      <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                    dy={10}
                    tickFormatter={(date) => {
                      const d = new Date(date);
                      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                  />
                  <Tooltip
                    cursor={{ fill: '#f8fafc', radius: 10 }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/90 backdrop-blur-md border border-gray-100 p-4 rounded-2xl shadow-2xl space-y-1">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(label).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <div className="flex items-center gap-2">
                              <p className="text-xl font-black text-gray-900">+{payload[0].value}</p>
                              <p className="text-xs font-bold text-gray-500">Users Joined</p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="url(#barGradient)"
                    radius={[8, 8, 4, 4]}
                    barSize={dateRange === 7 ? 40 : dateRange === 30 ? 15 : dateRange === 90 ? 6 : 4}
                    animationDuration={1500}
                    animationEasing="ease-out"
                  >
                    {(userGrowth?.series || []).map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        className="hover:opacity-80 transition-opacity cursor-pointer"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Flashcards Growth Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-500" />
              <h2 className="text-xl font-bold text-gray-800">Flashcards Growth</h2>
            </div>
            <div className="flex items-center gap-1.5 bg-indigo-50/50 px-3 py-1 rounded-full border border-indigo-100/50">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Health Matrix</span>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 hover:shadow-xl transition-all duration-500 group relative overflow-hidden min-h-[464px]">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-50/30 rounded-full blur-3xl group-hover:bg-indigo-100/40 transition-colors duration-700" />

            {flashcardStatsFetching && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center transition-all duration-300">
                <div className="flex flex-col items-center gap-2">
                  <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
                  <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest animate-pulse">Analyzing Cards...</p>
                </div>
              </div>
            )}

            <div className="h-[400px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={flashcardStats?.series || []} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                    dy={10}
                    tickFormatter={(date) => {
                      const d = new Date(date);
                      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                  />
                  <Tooltip
                    cursor={{ fill: '#f8fafc', radius: 10 }}
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white/90 backdrop-blur-md border border-gray-100 p-4 rounded-2xl shadow-2xl space-y-3">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(label).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <div className="space-y-2">
                              {payload.map((entry, index) => (
                                <div key={index} className="flex items-center justify-between gap-8">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">{entry.name}</p>
                                  </div>
                                  <p className="text-sm font-black text-gray-900">{entry.value}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend
                    verticalAlign="top"
                    align="right"
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ paddingTop: 0, paddingBottom: 20 }}
                    formatter={(value) => <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">{value}</span>}
                  />
                  <Bar
                    dataKey="created"
                    name="Cards Created"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                    barSize={dateRange === 7 ? 16 : dateRange === 30 ? 8 : dateRange === 90 ? 3 : 2}
                  />
                  <Bar
                    dataKey="errors"
                    name="Failed Generations"
                    fill="#f43f5e"
                    radius={[6, 6, 0, 0]}
                    barSize={dateRange === 7 ? 16 : dateRange === 30 ? 8 : dateRange === 90 ? 3 : 2}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}
