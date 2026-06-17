import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { ProtectedRoute, AdminRoute } from './ProtectedRoute'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import Sidebar from '../components/layout/Sidebar'
import { PageSkeleton } from '../components/ui/LoadingSpinner'

// Lazy loaded pages
const HomePage = lazy(() => import('../pages/public/HomePage'))
const SchedulePage = lazy(() => import('../pages/public/SchedulePage'))
const LoginPage = lazy(() => import('../pages/public/LoginPage'))
const RegisterPage = lazy(() => import('../pages/public/RegisterPage'))
const BookingPage = lazy(() => import('../pages/public/BookingPage'))
const HistoryPage = lazy(() => import('../pages/public/HistoryPage'))
const NotFoundPage = lazy(() => import('../pages/public/NotFoundPage'))

// Admin Pages
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const AdminBookings = lazy(() => import('../pages/admin/AdminBookings'))
const AdminCourts = lazy(() => import('../pages/admin/AdminCourts'))
const AdminPayments = lazy(() => import('../pages/admin/AdminPayments'))

// Layout component to handle AnimatePresence for page transitions
const AnimatedRoutes = () => {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes with Navbar & Footer */}
        <Route element={
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
              <Outlet />
            </main>
            <Footer />
          </div>
        }>
          <Route path="/" element={<HomePage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          <Route path="/booking" element={
            <ProtectedRoute><BookingPage /></ProtectedRoute>
          } />
          <Route path="/history" element={
            <ProtectedRoute><HistoryPage /></ProtectedRoute>
          } />
          
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Routes with Sidebar */}
        <Route path="/admin" element={
          <AdminRoute>
            <div className="flex min-h-screen bg-bg-base">
              <Sidebar />
              <main className="flex-1 w-full relative">
                <Outlet />
              </main>
            </div>
          </AdminRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="courts" element={<AdminCourts />} />
          <Route path="payments" element={<AdminPayments />} />
        </Route>
      </Routes>
    </AnimatePresence>
  )
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageSkeleton />}>
        <AnimatedRoutes />
      </Suspense>
    </BrowserRouter>
  )
}
