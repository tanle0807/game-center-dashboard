import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import LoginPage from '@/pages/Login'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/layout/DashboardLayout'
import DashboardHomePage from '@/pages/Dashboard/DashboardHomePage'
import UserListPage from '@/pages/Users/UserList'
import CreateUserPage from '@/pages/Users/CreateUserPage'
import UserDetailPage from '@/pages/Users/UserDetailPage'
import EditUserPage from '@/pages/Users/EditUserPage'
import ClientListPage from '@/pages/Clients/ClientList'
import ClientDetailPage from '@/pages/Clients/ClientDetailPage'
import FlashcardListPage from '@/pages/Flashcards/FlashcardList'
import FlashcardDetailPage from '@/pages/Flashcards/FlashcardDetailPage'
import FlashcardReportsPage from '@/pages/Flashcards/FlashcardReports'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Protected layout shell with nested routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Dashboard home - index route matches /dashboard exactly */}
            <Route index element={<DashboardHomePage />} />

            {/* Users Module Routes */}
            <Route path="users" element={<UserListPage />} />
            <Route path="users/create-:type" element={<CreateUserPage />} />
            <Route path="users/:userId" element={<UserDetailPage />} />
            <Route path="users/:userId/edit" element={<EditUserPage />} />

            {/* Clients Module Routes */}
            <Route path="clients" element={<ClientListPage />} />
            <Route path="clients/:clientId" element={<ClientDetailPage />} />

            {/* Flashcards Module Routes */}
            <Route path="flashcards" element={<FlashcardListPage />} />
            <Route path="flashcards/:id" element={<FlashcardDetailPage />} />
            <Route path="flashcards/reports" element={<FlashcardReportsPage />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
