import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserCheck,
  ChevronRight,
  X,
  Layers,
  Flag,
  BookOpen,
  FileText,
  BarChart2,
  CreditCard,
  Package,
  Receipt,
  Bell,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard', end: true },
  { label: 'Users Management', icon: Users, to: '/dashboard/users', end: false },
  { label: 'Clients Management', icon: UserCheck, to: '/dashboard/clients', end: false },
  { label: 'Flashcards', icon: Layers, to: '/dashboard/flashcards', end: false },
  { label: 'Flashcard Reports', icon: Flag, to: '/dashboard/flashcards/reports', end: false },
  { label: 'Topics', icon: BookOpen, to: '/dashboard/topics', end: false },
  { label: 'Content', icon: FileText, to: '/dashboard/content', end: false },
  { label: 'Statistics', icon: BarChart2, to: '/dashboard/statistics', end: true },
  { label: 'Plans', icon: CreditCard, to: '/dashboard/subscriptions/plans', end: false },
  { label: 'Subscriptions', icon: Package, to: '/dashboard/subscriptions', end: false },
  { label: 'Invoices', icon: Receipt, to: '/dashboard/subscriptions/invoices', end: false },
  { label: 'Notifications', icon: Bell, to: '/dashboard/notifications', end: true },
  { label: 'App Config', icon: Settings, to: '/dashboard/app-config', end: true },
]

interface SidebarProps {
  open: boolean
  collapsed: boolean
  onClose: () => void
  onToggleCollapse: () => void
}

export default function Sidebar({ open, collapsed, onClose, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      id="sidebar"
      className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col bg-white border-r border-gray-200',
        'transition-all duration-300 ease-in-out',
        // Mobile: slide in/out
        'md:relative md:translate-x-0 md:transition-none',
        open ? 'translate-x-0 w-64' : '-translate-x-full w-64',
        // Tablet: always icon-only and in-flow
        'md:w-[70px]',
        // Desktop: width based on collapsed state
        collapsed ? 'lg:w-[70px]' : 'lg:w-64'
      )}
      aria-label="Main navigation"
    >
      {/* Sidebar Header */}
      <div
        className={cn(
          'flex items-center border-b border-gray-200 h-16 px-4',
          'md:justify-center',
          collapsed ? 'lg:justify-center' : 'lg:justify-between'
        )}
      >
        <span
          className={cn(
            'font-bold text-lg text-blue-600',
            'md:hidden',
            collapsed ? 'lg:hidden' : 'lg:block'
          )}
        >
          FlashCA
        </span>

        {/* Desktop collapse toggle */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronRight
            size={16}
            className={cn('transition-transform', collapsed ? '' : 'rotate-180')}
          />
        </button>

        {/* Mobile close button */}
        <button
          onClick={onClose}
          className="md:hidden ml-auto p-1 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const IconComponent = item.icon
          return (
            <div key={item.to} className="relative group">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                    'md:justify-center md:px-0 md:mx-2',
                    collapsed
                      ? 'lg:justify-center lg:px-0 lg:mx-2'
                      : 'lg:justify-start lg:px-3 lg:mx-0 lg:gap-3',
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )
                }
                aria-describedby={`nav-tooltip-${item.label}`}
              >
                <IconComponent size={20} className="flex-shrink-0" />
                <span
                  className={cn(
                    'text-sm font-medium whitespace-nowrap transition-opacity duration-200',
                    'md:hidden',
                    collapsed ? 'lg:hidden' : 'lg:block'
                  )}
                >
                  {item.label}
                </span>
              </NavLink>

              {/* Tooltip for icon-only mode (tablet + desktop when collapsed) */}
              <div
                id={`nav-tooltip-${item.label}`}
                className={cn(
                  'absolute left-full ml-2 top-1/2 -translate-y-1/2',
                  'bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap',
                  'opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity',
                  'hidden md:block lg:hidden',
                  collapsed && 'lg:block'
                )}
                role="tooltip"
              >
                {item.label}
              </div>
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
