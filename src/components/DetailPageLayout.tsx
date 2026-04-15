import { ReactNode, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─────────────────────────────────────────────
// DetailPageLayout
// ─────────────────────────────────────────────
interface DetailPageLayoutProps {
  /** Page title shown next to the back button */
  title: string
  /** Route to navigate back to when the back button is clicked */
  backTo: string
  /** Optional badge / status element rendered on the right of the header */
  headerExtra?: ReactNode
  /** Main content area (left column — 8/10 of the width) */
  children: ReactNode
  /** Actions sidebar (right column — 2/10 of the width) */
  actions?: ReactNode
  /** Additional className for the outer wrapper */
  className?: string
}

export function DetailPageLayout({
  title,
  backTo,
  headerExtra,
  children,
  actions,
  className,
}: DetailPageLayoutProps) {
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only navigate back if no input/textarea is focused
      const target = e.target as HTMLElement
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
      
      if (e.key === 'Escape' && !isInput) {
        navigate(backTo)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigate, backTo])


  return (
    <div className={cn('p-8', className)}>
      {/* ── Header ────────────────────────────────── */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(backTo)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            title="Back"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        </div>

        {headerExtra && <div>{headerExtra}</div>}
      </div>

      {/* ── Body: 8 : 2 grid ──────────────────────── */}
      <div className="grid grid-cols-10 gap-6 items-start">
        {/* Main content — 8 columns if actions exist, 10 columns otherwise */}
        <div className={cn(
          "col-span-10 space-y-6",
          actions ? "lg:col-span-8" : "lg:col-span-10"
        )}>
          {children}
        </div>

        {/* Actions sidebar — 2 columns */}
        {actions && (
          <div className="col-span-10 lg:col-span-2 space-y-4">{actions}</div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// DetailSection — a white card inside the main content
// ─────────────────────────────────────────────
interface DetailSectionProps {
  title?: string
  children: ReactNode
  className?: string
}

export function DetailSection({ title, children, className }: DetailSectionProps) {
  return (
    <div className={cn('bg-white rounded-xl shadow-sm border border-gray-200', className)}>
      {title && (
        <div className="px-6 py-4 border-b bg-gray-50 rounded-t-xl">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">{title}</h2>
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  )
}

// ─────────────────────────────────────────────
// DetailField — label + value row inside a section
// ─────────────────────────────────────────────
interface DetailFieldProps {
  label: string
  children: ReactNode
  className?: string
}

export function DetailField({ label, children, className }: DetailFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span className="text-sm font-semibold text-gray-500">{label}</span>
      <div className="text-gray-900">{children}</div>
    </div>
  )
}

// ─────────────────────────────────────────────
// ActionsCard — the white card wrapping the action buttons
// ─────────────────────────────────────────────
interface ActionsCardProps {
  title?: string
  children: ReactNode
  footer?: ReactNode
}

export function ActionsCard({ title = 'Actions', children, footer }: ActionsCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <h3 className="font-semibold text-base text-gray-900 mb-4">{title}</h3>
      <div className="space-y-3">{children}</div>
      {footer && (
        <div className="mt-5 pt-4 border-t text-xs text-gray-500 space-y-1">{footer}</div>
      )}
    </div>
  )
}
