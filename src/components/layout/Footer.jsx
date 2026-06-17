import { Link } from 'react-router-dom'
import { MapPin, Phone, Globe, MessageCircle } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-bg-surface border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img src="/logo.png" alt="SmashArena Logo" className="w-10 h-10 object-contain drop-shadow-[0_0_5px_rgba(var(--primary-rgb),0.3)]" />
              <span className="font-display text-xl tracking-tight">SMASHARENA</span>
            </div>
            <p className="text-text-secondary text-sm leading-relaxed max-w-md">
              GOR Badminton profesional di Sidoarjo dengan 6 lapangan premium.
              Sistem booking online 24/7 dengan pembayaran QRIS.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a href="#" className="p-2 rounded-lg bg-bg-elevated hover:bg-primary/10 text-text-muted hover:text-primary transition-all">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-bg-elevated hover:bg-primary/10 text-text-muted hover:text-primary transition-all">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-4">Menu</h4>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Beranda' },
                { to: '/schedule', label: 'Jadwal Lapangan' },
                { to: '/booking', label: 'Booking' },
                { to: '/history', label: 'Riwayat' },
              ].map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-4">Kontak</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-text-secondary">
                <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                Desa Sumorame, Kec. Candi, Kab. Sidoarjo
              </li>
              <li className="flex items-center gap-2 text-sm text-text-secondary">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                +62 812-3456-7890
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-muted">
            © 2025 SmashArena Badminton. All rights reserved.
          </p>
          <p className="text-xs text-text-muted">
            Sistem Informasi Booking Lapangan Badminton — Universitas Muhammadiyah Sidoarjo
          </p>
        </div>
      </div>
    </footer>
  )
}
