import { Link } from 'react-router-dom'

export default function DashboardHomePage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-gray-600 mt-2">Welcome to the admin dashboard</p>
      <nav className="mt-8 space-y-2" aria-label="Module shortcuts">
        <h2 className="text-lg font-semibold mb-4">Modules</h2>
        <Link
          to="/dashboard/users"
          className="block px-4 py-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg"
        >
          Users Management
        </Link>
        <Link
          to="/dashboard/clients"
          className="block px-4 py-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg"
        >
          Clients Management
        </Link>
      </nav>
    </div>
  )
}
