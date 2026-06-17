import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, ClipboardList, CreditCard, Users, LogOut, Bell } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import { notificationAPI } from '../../services/notificationService'
import { cn } from '../../utils/cn'

const menuItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/bookings', label: 'Kelola Booking', icon: ClipboardList },
  { to: '/admin/courts', label: 'Kelola Lapangan', icon: LayoutDashboard },
  { to: '/admin/payments', label: 'Konfirmasi Pembayaran', icon: CreditCard },
]

export default function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const [showNotif, setShowNotif] = useState(false)
  const [notifications, setNotifications] = useState([])
  const unreadCount = notifications.filter(n => !n.read).length

  useEffect(() => {
    const fetchNotifs = () => {
      const res = notificationAPI.get('admin')
      setNotifications(res.data.notifications)
    }
    fetchNotifs()
    const interval = setInterval(fetchNotifs, 3000)
    return () => clearInterval(interval)
  }, [])

  const handleMarkAsRead = () => {
    notificationAPI.markAllAsRead('admin')
    setNotifications(notifications.map(n => ({...n, read: true})))
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-bg-surface border-r border-border z-40 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-border flex justify-between items-center relative">
        <Link to="/admin" className="flex items-center gap-3">
          <img src="/logo.png" alt="SmashArena Logo" className="w-10 h-10 object-contain drop-shadow-[0_0_5px_rgba(var(--primary-rgb),0.3)]" />
          <div>
            <span className="font-display text-lg tracking-tight text-text-primary block leading-none">
              SMASHARENA
            </span>
            <span className="text-[10px] text-text-muted uppercase tracking-widest">Admin Panel</span>
          </div>
        </Link>

        {/* Admin Notification Bell */}
        <button 
          onClick={() => setShowNotif(!showNotif)}
          className="p-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-primary transition-colors cursor-pointer relative"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-bg-surface"></span>
          )}
        </button>

        {/* Dropdown */}
        <AnimatePresence>
          {showNotif && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="absolute left-full top-6 ml-2 w-80 bg-bg-elevated border border-border rounded-xl shadow-2xl z-50 overflow-hidden"
            >
              <div className="p-4 border-b border-border flex justify-between items-center bg-bg-surface">
                <h3 className="font-semibold text-text-primary">Notifikasi Admin</h3>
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

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map(item => {
          const isActive = location.pathname === item.to
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary/10 text-primary border border-primary/20'
                  : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-border">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-2 rounded-xl text-sm text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all mb-2"
        >
          ← Kembali ke Website
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all w-full cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </aside>
  )
}
