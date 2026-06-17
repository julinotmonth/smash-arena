import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, Download, Calendar, MapPin, Clock, Eye, AlertCircle } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'
import { bookingAPI } from '../../services/bookingService'
import PageWrapper from '../../components/layout/PageWrapper'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { cn } from '../../utils/cn'

export default function HistoryPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [detailModal, setDetailModal] = useState({ isOpen: false, data: null })

  const tabs = [
    { id: 'all', label: 'Semua' },
    { id: 'confirmed', label: 'Terkonfirmasi' },
    { id: 'pending', label: 'Pending' },
    { id: 'waiting_payment', label: 'Menunggu Bayar' },
    { id: 'rejected', label: 'Ditolak' }
  ]

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const response = await bookingAPI.getMyBookings({
        status: activeTab,
        search: searchQuery
      })
      setBookings(response.data.bookings)
    } catch (error) {
      console.error('Failed to fetch history:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [activeTab, searchQuery])

  // Handle search with debounce
  const handleSearch = (e) => {
    setSearchQuery(e.target.value)
  }

  const handleDownload = (booking) => {
    const receiptContent = `===================================
SMASHARENA BADMINTON
STRUK PEMBAYARAN
===================================
No. Booking : ${booking.bookingCode}
Nama        : ${booking.userName}
Telepon     : ${booking.userPhone}
Lapangan    : ${booking.courtName}
Tanggal     : ${booking.date}
Waktu       : ${booking.startTime} - ${booking.endTime} (${booking.duration} Jam)
Total Biaya : Rp ${booking.totalPrice.toLocaleString('id-ID')}
Status      : LUNAS
===================================
Terima kasih telah memesan di SmashArena!`;
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Struk_${booking.bookingCode}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <PageWrapper className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl mb-2">RIWAYAT BOOKING SAYA</h1>
          <p className="text-text-secondary">Pantau status pemesanan lapangan Anda di sini</p>
        </div>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Cari no. booking..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full bg-bg-elevated border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-border-active transition-all"
          />
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-8 pb-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap border cursor-pointer",
              activeTab === tab.id
                ? "bg-primary text-black border-primary shadow-lg shadow-primary/20"
                : "bg-bg-surface border-border text-text-secondary hover:text-text-primary hover:border-border-active"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* History List */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : bookings.length === 0 ? (
        <Card className="py-20 text-center flex flex-col items-center justify-center bg-bg-surface/50 border-dashed">
          <div className="w-16 h-16 rounded-full bg-bg-elevated flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-text-muted" />
          </div>
          <h3 className="text-xl font-bold mb-2">Belum Ada Riwayat</h3>
          <p className="text-text-secondary mb-6 max-w-sm">
            Anda belum memiliki riwayat pemesanan yang sesuai dengan filter.
          </p>
          <Button onClick={() => window.location.href='/schedule'} variant="secondary">
            Pesan Lapangan Sekarang
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {bookings.map((booking, i) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Card className="p-0 overflow-hidden group">
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-5 pb-5 border-b border-border/50">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-mono font-bold text-primary tracking-wider">
                            {booking.bookingCode}
                          </span>
                          <span className="text-xs text-text-muted">
                            {format(parseISO(booking.createdAt), 'dd MMM yyyy, HH:mm')}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-text-primary">
                          {booking.courtName}
                        </h3>
                      </div>
                      <Badge status={booking.status} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Calendar className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs text-text-muted mb-0.5">Tanggal Main</p>
                          <p className="text-sm font-medium text-text-primary">
                            {format(parseISO(booking.date), 'EEEE, dd MMMM yyyy', { locale: id })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-accent-yellow/10">
                          <Clock className="w-4 h-4 text-accent-yellow" />
                        </div>
                        <div>
                          <p className="text-xs text-text-muted mb-0.5">Waktu & Durasi</p>
                          <p className="text-sm font-medium text-text-primary font-mono">
                            {booking.startTime} - {booking.endTime} ({booking.duration} Jam)
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-green-500/10">
                          <MapPin className="w-4 h-4 text-green-500" />
                        </div>
                        <div>
                          <p className="text-xs text-text-muted mb-0.5">Total Harga</p>
                          <p className="text-sm font-bold text-green-400">
                            Rp {booking.totalPrice.toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button variant="secondary" size="sm" className="flex-1 sm:flex-none" onClick={() => setDetailModal({ isOpen: true, data: booking })}>
                        <Eye className="w-4 h-4" /> Detail
                      </Button>
                      {booking.status === 'confirmed' && (
                        <Button variant="ghost" size="sm" className="flex-1 sm:flex-none border border-border" onClick={() => handleDownload(booking)}>
                          <Download className="w-4 h-4" /> Download Bukti
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination Placeholder */}
      {bookings.length > 0 && (
        <div className="mt-8 flex justify-center">
          <Button variant="ghost" size="sm">Tampilkan Lebih Banyak</Button>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={detailModal.isOpen}
        onClose={() => setDetailModal({ isOpen: false, data: null })}
        title="Detail Booking"
      >
        {detailModal.data && (
          <div className="space-y-6">
            <div className="bg-bg-elevated p-4 rounded-xl border border-border">
              <div className="flex justify-between items-center mb-4">
                <span className="text-text-secondary text-sm">Status</span>
                <Badge status={detailModal.data.status} />
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-text-muted">No. Booking</p>
                  <p className="font-mono font-bold text-primary">{detailModal.data.bookingCode}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted">Nama Penyewa</p>
                  <p className="font-medium text-text-primary">{detailModal.data.userName}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted">No. HP</p>
                  <p className="font-medium text-text-primary">{detailModal.data.userPhone}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                <p className="text-xs text-text-muted mb-1">Jadwal</p>
                <p className="font-medium text-text-primary">{format(parseISO(detailModal.data.date), 'dd MMM yyyy', { locale: id })}</p>
                <p className="text-sm text-text-secondary">{detailModal.data.startTime} - {detailModal.data.endTime}</p>
              </div>
              <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                <p className="text-xs text-text-muted mb-1">Lapangan</p>
                <p className="font-medium text-text-primary">{detailModal.data.courtName}</p>
                <p className="text-sm text-text-secondary">{detailModal.data.duration} Jam</p>
              </div>
            </div>

            <div className="flex justify-between items-center p-4 bg-green-500/10 rounded-xl border border-green-500/20">
              <span className="font-medium text-text-primary">Total Harga</span>
              <span className="text-xl font-bold text-green-400">Rp {detailModal.data.totalPrice.toLocaleString('id-ID')}</span>
            </div>

            <div className="flex justify-end pt-4">
              <Button variant="secondary" onClick={() => setDetailModal({ isOpen: false, data: null })}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PageWrapper>
  )
}
