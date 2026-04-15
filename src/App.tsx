import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import LoginPage from '@/pages/Login'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import UserListPage from '@/pages/Users/UserList'
import CreateUserPage from '@/pages/Users/CreateUserPage'
import UserDetailPage from '@/pages/Users/UserDetailPage'
import EditUserPage from '@/pages/Users/EditUserPage'
import ClientListPage from '@/pages/Clients/ClientList'
import ClientDetailPage from '@/pages/Clients/ClientDetailPage'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <div className="p-8">
                  <h1 className="text-2xl font-bold">Dashboard</h1>
                  <p className="text-gray-600 mt-2">Welcome to the admin dashboard</p>
                  <nav className="mt-8 space-y-2">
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
              </ProtectedRoute>
            }
          />
          {/* Users Module Routes */}
          <Route
            path="/dashboard/users"
            element={
              <ProtectedRoute>
                <UserListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/users/create-:type"
            element={
              <ProtectedRoute>
                <CreateUserPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/users/:userId"
            element={
              <ProtectedRoute>
                <UserDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/users/:userId/edit"
            element={
              <ProtectedRoute>
                <EditUserPage />
              </ProtectedRoute>
            }
          />

          {/* Clients Module Routes */}
          <Route
            path="/dashboard/clients"
            element={
              <ProtectedRoute>
                <ClientListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/clients/:clientId"
            element={
              <ProtectedRoute>
                <ClientDetailPage />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
