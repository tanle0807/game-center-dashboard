import { useState } from 'react'
import { Button } from '@/components/Button'
import { useBroadcastNotification, useSendToUser, useSendToFilter } from '@/hooks/useNotifications'
import { Bell, User, Users, Filter, Send, CheckCircle2, Smartphone, Globe, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function NotificationsPage() {
  const [tab, setTab] = useState<'broadcast' | 'user' | 'filter'>('broadcast')
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const broadcastMutation = useBroadcastNotification()
  const sendToUserMutation = useSendToUser()
  const sendToFilterMutation = useSendToFilter()

  const [broadcastForm, setBroadcastForm] = useState({ title: '', body: '' })
  const [userForm, setUserForm] = useState({ userId: '', title: '', body: '' })
  const [filterForm, setFilterForm] = useState({
    title: '',
    body: '',
    platform: '' as 'ios' | 'android' | 'web' | '',
    hasActiveSubscription: false,
  })

  const notify = (msg: string) => {
    setSuccessMessage(msg)
    setTimeout(() => setSuccessMessage(null), 4000)
  }

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await broadcastMutation.mutateAsync({
        title: broadcastForm.title,
        body: broadcastForm.body,
        data: {},
      })
      notify('Broadcast notification dispatched to all users')
      setBroadcastForm({ title: '', body: '' })
    } catch (err) {
      console.error(err)
    }
  }

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await sendToUserMutation.mutateAsync({
        userId: userForm.userId,
        title: userForm.title,
        body: userForm.body,
        data: {},
      })
      notify('Targeted notification sent to user')
      setUserForm({ userId: '', title: '', body: '' })
    } catch (err) {
      console.error(err)
    }
  }

  const handleFilterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await sendToFilterMutation.mutateAsync({
        title: filterForm.title,
        body: filterForm.body,
        data: {},
        ...(filterForm.platform && { platform: filterForm.platform }),
        ...(filterForm.hasActiveSubscription && { hasActiveSubscription: true }),
      })
      notify('Segmented notification dispatched successfully')
      setFilterForm({ title: '', body: '', platform: '', hasActiveSubscription: false })
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-12">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 text-blue-600 mb-1">
          <Bell className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-widest">Communication Center</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">Push Notifications</h1>
        <p className="text-gray-500 font-medium font-medium">Draft and dispatch notifications to your user base or specific segments.</p>
      </div>

      {successMessage && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 text-emerald-700 px-6 py-4 rounded-[1.5rem] shadow-sm animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5" />
          <p className="font-bold text-sm">{successMessage}</p>
        </div>
      )}

      {/* Modern Tabs */}
      <div className="flex bg-gray-100 p-1.5 rounded-3xl w-fit shadow-inner">
        <TabButton active={tab === 'broadcast'} onClick={() => setTab('broadcast')} icon={<Users className="w-4 h-4" />} label="Broadcast" />
        <TabButton active={tab === 'user'} onClick={() => setTab('user')} icon={<User className="w-4 h-4" />} label="Direct" />
        <TabButton active={tab === 'filter'} onClick={() => setTab('filter')} icon={<Filter className="w-4 h-4" />} label="Segmented" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Form Area */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10">
            {tab === 'broadcast' && (
              <form onSubmit={handleBroadcastSubmit} className="space-y-8">
                <div className="space-y-6">
                  <FormInput label="Notification Title" value={broadcastForm.title} onChange={(v) => setBroadcastForm(f => ({...f, title: v}))} placeholder="What's the headline?" />
                  <FormTextArea label="Notification Body" value={broadcastForm.body} onChange={(v) => setBroadcastForm(f => ({...f, body: v}))} placeholder="Draft your content here..." />
                </div>
                <Button type="submit" size="lg" disabled={broadcastMutation.isPending} className="w-full py-6 rounded-2xl font-black text-lg gap-3">
                  <Send className="w-5 h-5" />
                  {broadcastMutation.isPending ? 'Propagating...' : 'Blast All Users'}
                </Button>
              </form>
            )}

            {tab === 'user' && (
              <form onSubmit={handleUserSubmit} className="space-y-8">
                <div className="space-y-6">
                  <FormInput label="Target User ID" value={userForm.userId} onChange={(v) => setUserForm(f => ({...f, userId: v}))} placeholder="Enter the recipient's unique ID" />
                  <FormInput label="Notification Title" value={userForm.title} onChange={(v) => setUserForm(f => ({...f, title: v}))} placeholder="What's the headline?" />
                  <FormTextArea label="Notification Body" value={userForm.body} onChange={(v) => setUserForm(f => ({...f, body: v}))} placeholder="Draft your content here..." />
                </div>
                <Button type="submit" size="lg" disabled={sendToUserMutation.isPending} className="w-full py-6 rounded-2xl font-black text-lg gap-3">
                  <Send className="w-5 h-5" />
                  {sendToUserMutation.isPending ? 'Dispatching...' : 'Send Direct Push'}
                </Button>
              </form>
            )}

            {tab === 'filter' && (
              <form onSubmit={handleFilterSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Device Platform</label>
                      <select
                        value={filterForm.platform}
                        onChange={(e) => setFilterForm(f => ({...f, platform: e.target.value as any}))}
                        className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                      >
                        <option value="">All Ecosystems</option>
                        <option value="ios">iOS / Apple</option>
                        <option value="android">Android / Google</option>
                        <option value="web">Web Browser</option>
                      </select>
                   </div>
                   <div className="flex items-center gap-4 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 mt-6">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filterForm.hasActiveSubscription}
                          onChange={(e) => setFilterForm(f => ({...f, hasActiveSubscription: e.target.checked}))}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                      </label>
                      <span className="text-xs font-bold text-emerald-900">Paid Subscribers Only</span>
                   </div>
                </div>
                <div className="space-y-6">
                  <FormInput label="Notification Title" value={filterForm.title} onChange={(v) => setFilterForm(f => ({...f, title: v}))} placeholder="What's the headline?" />
                  <FormTextArea label="Notification Body" value={filterForm.body} onChange={(v) => setFilterForm(f => ({...f, body: v}))} placeholder="Draft your content here..." />
                </div>
                <Button type="submit" size="lg" disabled={sendToFilterMutation.isPending} className="w-full py-6 rounded-2xl font-black text-lg gap-3">
                  <Send className="w-5 h-5" />
                  {sendToFilterMutation.isPending ? 'Segmenting...' : 'Dispatch to Segment'}
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Info Area */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-indigo-50/50 rounded-[2rem] p-8 border border-indigo-100 flex flex-col gap-6">
              <div className="p-4 bg-white rounded-2xl w-fit shadow-sm text-indigo-600">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-indigo-900 mb-2">Global Reach</h3>
                <p className="text-indigo-800/60 text-sm font-medium leading-relaxed">
                  Notifications sent via the Broadcast tab will be delivered to every registered device token in our database across all platforms.
                </p>
              </div>
           </div>

           <div className="bg-emerald-50/50 rounded-[2rem] p-8 border border-emerald-100 flex flex-col gap-6">
              <div className="p-4 bg-white rounded-2xl w-fit shadow-sm text-emerald-600">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-emerald-900 mb-2">Safe Delivery</h3>
                <p className="text-emerald-800/60 text-sm font-medium leading-relaxed">
                  We leverage Firebase Cloud Messaging (FCM) to ensure high delivery rates and battery-efficient wake cycles for user devices.
                </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  )
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2.5 px-6 py-2.5 rounded-2xl text-sm font-bold transition-all duration-300",
        active ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function FormInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none"
        placeholder={placeholder}
        required
      />
    </div>
  )
}

function FormTextArea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-sm font-semibold focus:ring-2 focus:ring-blue-500 transition-all outline-none resize-none"
        placeholder={placeholder}
        required
      />
    </div>
  )
}
