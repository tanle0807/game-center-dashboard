import { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Menu, Bell, Search, LogOut } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { user } = useAuth()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  // Close user menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false)
      }
    }

    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [userMenuOpen])

  // Close user menu on Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && userMenuOpen) {
        setUserMenuOpen(false)
      }
    }

    if (userMenuOpen) {
      document.addEventListener('keydown', handleEscape)
      return () => document.removeEventListener('keydown', handleEscape)
    }
  }, [userMenuOpen])

  const handleLogout = () => {
    localStorage.removeItem('token')
    queryClient.removeQueries({ queryKey: ['user'] })
    navigate('/login', { replace: true })
  }

  const userInitial = (user?.name?.[0] ?? user?.username?.[0] ?? '?').toUpperCase()

  return (
    <header className="flex items-center justify-between h-16 px-4 bg-white border-b border-gray-200 flex-shrink-0">
      {/* Left: hamburger (mobile only) */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="md:hidden p-1 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Open navigation menu"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        {/* Search button */}
        <button
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Search"
        >
          <Search size={20} />
        </button>

        {/* Notifications */}
        <button
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        {/* User menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen((o) => !o)}
            aria-label="User menu"
            aria-haspopup="true"
            aria-expanded={userMenuOpen}
            className={cn(
              'flex items-center gap-2 px-3 py-1 rounded-lg transition-colors',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
              userMenuOpen ? 'bg-gray-100' : 'hover:bg-gray-100'
            )}
          >
            {/* Avatar initials */}
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium">
              {userInitial}
            </div>
            <span className="hidden sm:block text-sm font-medium text-gray-700">
              {user?.name ?? user?.username}
            </span>
          </button>

          {/* Dropdown menu */}
          {userMenuOpen && (
            <div
              className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
              role="menu"
            >
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">{user?.name ?? user?.username}</p>
                <p className="text-xs text-gray-500">{user?.role}</p>
              </div>
              <button
                className={cn(
                  'flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600',
                  'hover:bg-red-50 transition-colors',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-inset'
                )}
                role="menuitem"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
