import { Check, Clock, AlertCircle, X, Circle } from 'lucide-react'

export const statusConfig = {
  confirmed: {
    label: 'Terkonfirmasi',
    color: 'text-green-400 bg-green-400/10 border-green-400/30',
    icon: Check,
  },
  pending: {
    label: 'Menunggu Konfirmasi',
    color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    icon: Clock,
  },
  waiting_payment: {
    label: 'Menunggu Pembayaran',
    color: 'text-orange-400 bg-orange-400/10 border-orange-400/30',
    icon: AlertCircle,
  },
  rejected: {
    label: 'Ditolak',
    color: 'text-red-400 bg-red-400/10 border-red-400/30',
    icon: X,
  },
  available: {
    label: 'Tersedia',
    color: 'text-green-400 bg-green-400/10 border-green-400/30',
    icon: Circle,
  },
  booked: {
    label: 'Terisi',
    color: 'text-red-400 bg-red-400/10 border-red-400/30',
    icon: X,
  },
  closed: {
    label: 'Tutup',
    color: 'text-gray-400 bg-gray-400/10 border-gray-400/30',
    icon: X,
  },
}
