import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, LogOut, User, CalendarDays, ClipboardList, Home, Bell } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import { notificationAPI } from '../../services/notificationService'
import Button from '../ui/Button'
import { cn } from '../../utils/cn'

const navLinks = [
  { to: '/', label: 'Beranda', icon: Home },
  { to: '/schedule', label: 'Jadwal', icon: CalendarDays },
]

const authLinks = [
  { to: '/booking', label: 'Booking', icon: ClipboardList },
  { to: '/history', label: 'Riwayat', icon: CalendarDays },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showNotif, setShowNotif] = useState(false)
  const { isAuthenticated, user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  
  const [notifications, setNotifications] = useState([])
  const unreadCount = notifications.filter(n => !n.read).length

  useEffect(() => {
    if (isAuthenticated && user?.role === 'user') {
      const fetchNotifs = () => {
        const res = notificationAPI.get('user')
        setNotifications(res.data.notifications)
      }
      fetchNotifs()
      const interval = setInterval(fetchNotifs, 3000) // Poll for mock notifications
      return () => clearInterval(interval)
    }
  }, [isAuthenticated, user])

  const handleMarkAsRead = () => {
    notificationAPI.markAllAsRead('user')
    setNotifications(notifications.map(n => ({...n, read: true})))
  }

  const handleLogout = () => {
    logout()
    navigate('/')
    setMobileOpen(false)
  }

  const allLinks = [...navLinks, ...(isAuthenticated ? authLinks : [])]

  // Hide navbar on admin pages
  if (location.pathname.startsWith('/admin')) return null

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-md rounded-full group-hover:bg-primary/40 transition-all"></div>
              <img 
                src="/logo.png" 
                alt="SmashArena Logo" 
                className="relative w-10 h-10 lg:w-12 lg:h-12 object-contain drop-shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)] group-hover:scale-110 transition-transform duration-300" 
              />
            </div>
            <span className="font-display text-xl lg:text-2xl tracking-tighter text-text-primary group-hover:text-primary transition-colors">
              SMASHARENA
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {allLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  location.pathname === link.to
                    ? 'text-primary bg-primary/10'
                    : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {user?.role === 'admin' && (
                  <Link to="/admin">
                    <Button variant="ghost" size="sm">Dashboard Admin</Button>
                  </Link>
                )}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated">
                  <User className="w-4 h-4 text-primary" />
                  <span className="text-sm text-text-primary">{user?.name}</span>
                </div>
                {/* Notification Bell */}
                {user?.role === 'user' && (
                  <div className="relative">
                    <button 
                      onClick={() => setShowNotif(!showNotif)}
                      className="p-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-primary transition-colors cursor-pointer relative"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-bg-surface"></span>
                      )}
                    </button>
                    
                    {/* Dropdown */}
                    <AnimatePresence>
                      {showNotif && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute right-0 mt-2 w-80 bg-bg-elevated border border-border rounded-xl shadow-2xl z-50 overflow-hidden"
                        >
                          <div className="p-4 border-b border-border flex justify-between items-center bg-bg-surface">
                            <h3 className="font-semibold text-text-primary">Notifikasi</h3>
                            {unreadCount > 0 && (
                              <button onClick={handleMarkAsRead} className="text-xs text-primary hover:underline cursor-pointer">
                                Tandai dibaca
                              </button>
                            )}
                          </div>
                          <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                              <div className="p-6 text-center text-sm text-text-muted">
                                Belum ada notifikasi
                              </div>
                            ) : (
                              <div className="divide-y divide-border/50">
                                {notifications.map(notif => (
                                  <div key={notif.id} className={cn("p-4 transition-colors", notif.read ? "opacity-70" : "bg-primary/5")}>
                                    <p className="text-sm text-text-primary">{notif.message}</p>
                                    <p className="text-xs text-text-muted mt-1">Baru saja</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-red-400 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">Masuk</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">Daftar</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/5 text-text-primary cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border overflow-hidden bg-bg-surface"
          >
            <div className="px-4 py-4 space-y-1">
              {allLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                    location.pathname === link.to
                      ? 'text-primary bg-primary/10'
                      : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                  )}
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 mt-3 border-t border-border space-y-2">
                {isAuthenticated ? (
                  <>
                    <div className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary">
                      <User className="w-4 h-4 text-primary" />
                      {user?.name}
                    </div>
                    {user?.role === 'admin' && (
                      <Link to="/admin" onClick={() => setMobileOpen(false)}>
                        <Button variant="secondary" size="sm" className="w-full">Dashboard Admin</Button>
                      </Link>
                    )}
                    <Button variant="danger" size="sm" className="w-full" onClick={handleLogout}>
                      <LogOut className="w-4 h-4" /> Keluar
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      <Button variant="secondary" size="sm" className="w-full">Masuk</Button>
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      <Button variant="primary" size="sm" className="w-full mt-2">Daftar</Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
