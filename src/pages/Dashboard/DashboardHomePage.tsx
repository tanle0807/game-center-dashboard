import { Link } from 'react-router-dom'
import { 
  Users, 
  Smartphone, 
  BookOpen, 
  Layers, 
  FileText, 
  AlertTriangle, 
  BarChart3, 
  ShieldCheck, 
  CreditCard, 
  Receipt, 
  Bell, 
  Settings,
  ArrowRight
} from 'lucide-react'

export default function DashboardHomePage() {
  const modules = [
    { to: '/dashboard/users', label: 'User Operations', description: 'Manage internal admin accounts', icon: <Users className="w-5 h-5" />, color: 'blue' },
    { to: '/dashboard/clients', label: 'Client Base', description: 'Monitor end-user accounts', icon: <Smartphone className="w-5 h-5" />, color: 'indigo' },
    { to: '/dashboard/topics', label: 'Knowledge Topics', description: 'Curate learning categories', icon: <BookOpen className="w-5 h-5" />, color: 'emerald' },
    { to: '/dashboard/content', label: 'Content Library', description: 'Manage primary learning data', icon: <FileText className="w-5 h-5" />, color: 'amber' },
    { to: '/dashboard/flashcards', label: 'Flashcard Vault', description: 'Review all generated cards', icon: <Layers className="w-5 h-5" />, color: 'rose' },
    { to: '/dashboard/flashcards/reports', label: 'User Reports', description: 'Resolve content disputes', icon: <AlertTriangle className="w-5 h-5" />, color: 'orange' },
    { to: '/dashboard/statistics', label: 'Market Insights', description: 'Analyze platform growth', icon: <BarChart3 className="w-5 h-5" />, color: 'violet' },
    { to: '/dashboard/subscriptions/plans', label: 'Revenue Plans', description: 'Configure pricing tiers', icon: <ShieldCheck className="w-5 h-5" />, color: 'cyan' },
    { to: '/dashboard/subscriptions', label: 'Subscription Log', description: 'Track active user plans', icon: <CreditCard className="w-5 h-5" />, color: 'emerald' },
    { to: '/dashboard/subscriptions/invoices', label: 'Billing Invoices', description: 'Review financial records', icon: <Receipt className="w-5 h-5" />, color: 'slate' },
    { to: '/dashboard/notifications', label: 'Global Comms', description: 'Dispatch push notifications', icon: <Bell className="w-5 h-5" />, color: 'pink' },
    { to: '/dashboard/app-config', label: 'System Settings', description: 'Global app configuration', icon: <Settings className="w-5 h-5" />, color: 'blue' },
  ]

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-white rounded-[3rem] border border-gray-100 p-12 shadow-xl shadow-blue-50/50">
        <div className="relative z-10 max-w-2xl">
          <Badge text="Admin Control Center" />
          <h1 className="text-5xl font-black tracking-tight text-gray-900 mt-6 leading-[1.1]">
            Welcome back to <span className="text-blue-600">FlashCa</span> Operations.
          </h1>
          <p className="text-gray-500 mt-6 text-lg font-medium leading-relaxed">
            Manage your knowledge ecosystem, monitor financial growth, and communicate with your global user base from one unified command center.
          </p>
        </div>
        
        {/* Decor */}
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[120%] bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full blur-3xl opacity-50" />
      </div>

      {/* Grid Section */}
      <div className="space-y-8">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-2xl font-black text-gray-900">Platform Modules</h2>
          <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">{modules.length} Functional Areas</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {modules.map((module, idx) => (
            <Link
              key={idx}
              to={module.to}
              className="group bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm hover:shadow-2xl hover:translate-y-[-8px] transition-all duration-300 flex flex-col h-full"
            >
              <div className={`p-4 rounded-2xl w-fit mb-6 transition-transform group-hover:scale-110 duration-300 ${getColorClasses(module.color)}`}>
                {module.icon}
              </div>
              <h3 className="text-lg font-extrabold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{module.label}</h3>
              <p className="text-gray-500 text-sm font-medium leading-relaxed flex-grow">
                {module.description}
              </p>
              <div className="mt-8 flex items-center text-blue-600 text-xs font-black uppercase tracking-widest gap-2 opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all duration-300">
                Enter Module <ArrowRight className="w-3 h-3" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function Badge({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-black bg-blue-50 text-blue-600 uppercase tracking-widest border border-blue-100/50">
      {text}
    </span>
  )
}

function getColorClasses(color: string) {
  const classes: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    orange: 'bg-orange-50 text-orange-600',
    violet: 'bg-violet-50 text-violet-600',
    cyan: 'bg-cyan-50 text-cyan-600',
    slate: 'bg-slate-50 text-slate-600',
    pink: 'bg-pink-50 text-pink-600',
  }
  return classes[color] || classes.blue
}
