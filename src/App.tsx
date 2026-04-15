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
import TopicListPage from '@/pages/Topics/TopicList'
import CreateTopicPage from '@/pages/Topics/CreateTopicPage'
import EditTopicPage from '@/pages/Topics/EditTopicPage'
import ContentListPage from '@/pages/Content/ContentList'
import CreateContentPage from '@/pages/Content/CreateContentPage'
import EditContentPage from '@/pages/Content/EditContentPage'
import StatisticsPage from '@/pages/Statistics/StatisticsPage'
import PlanListPage from '@/pages/Subscriptions/PlanList'
import SubscriptionListPage from '@/pages/Subscriptions/SubscriptionList'
import SubscriptionDetailPage from '@/pages/Subscriptions/SubscriptionDetailPage'
import InvoiceListPage from '@/pages/Subscriptions/InvoiceList'
import NotificationsPage from '@/pages/Notifications/NotificationsPage'
import AppConfigPage from '@/pages/AppConfig/AppConfigPage'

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

            {/* Topics Module Routes */}
            <Route path="topics" element={<TopicListPage />} />
            <Route path="topics/create" element={<CreateTopicPage />} />
            <Route path="topics/:topicId/edit" element={<EditTopicPage />} />

            {/* Content Module Routes */}
            <Route path="content" element={<ContentListPage />} />
            <Route path="content/create" element={<CreateContentPage />} />
            <Route path="content/:contentId/edit" element={<EditContentPage />} />

            {/* Statistics Module Routes */}
            <Route path="statistics" element={<StatisticsPage />} />

            {/* Subscriptions Module Routes */}
            <Route path="subscriptions/plans" element={<PlanListPage />} />
            <Route path="subscriptions" element={<SubscriptionListPage />} />
            <Route path="subscriptions/:id" element={<SubscriptionDetailPage />} />
            <Route path="subscriptions/invoices" element={<InvoiceListPage />} />

            {/* Notifications Module Routes */}
            <Route path="notifications" element={<NotificationsPage />} />

            {/* App Config Module Routes */}
            <Route path="app-config" element={<AppConfigPage />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
