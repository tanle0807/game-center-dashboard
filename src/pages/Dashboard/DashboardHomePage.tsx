import { Link } from 'react-router-dom'

export default function DashboardHomePage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-gray-600 mt-2">Welcome to the admin dashboard</p>
      <nav className="mt-8" aria-label="Module shortcuts">
        <h2 className="text-lg font-semibold mb-4">Modules</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          <Link
            to="/dashboard/users"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Users Management
          </Link>
          <Link
            to="/dashboard/clients"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Clients Management
          </Link>
          <Link
            to="/dashboard/topics"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Topics
          </Link>
          <Link
            to="/dashboard/content"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Content
          </Link>
          <Link
            to="/dashboard/flashcards"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Flashcards
          </Link>
          <Link
            to="/dashboard/flashcards/reports"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Flashcard Reports
          </Link>
          <Link
            to="/dashboard/statistics"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Statistics
          </Link>
          <Link
            to="/dashboard/subscriptions/plans"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Plans
          </Link>
          <Link
            to="/dashboard/subscriptions"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Subscriptions
          </Link>
          <Link
            to="/dashboard/subscriptions/invoices"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Invoices
          </Link>
          <Link
            to="/dashboard/notifications"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            Notifications
          </Link>
          <Link
            to="/dashboard/app-config"
            className="block px-4 py-3 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg border border-blue-200"
          >
            App Config
          </Link>
        </div>
      </nav>
    </div>
  )
}
