import { useState, useEffect } from 'react'
import { Search, CheckCircle, XCircle, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { bookingAPI } from '../../services/bookingService'
import PageWrapper from '../../components/layout/PageWrapper'
import Card from '../../components/ui/Card'
import Table from '../../components/ui/Table'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { cn } from '../../utils/cn'

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')
  const [detailModal, setDetailModal] = useState({ isOpen: false, data: null })

  const filters = [
    { id: 'all', label: 'Semua Booking' },
    { id: 'pending', label: 'Pending Konfirmasi' },
    { id: 'confirmed', label: 'Terkonfirmasi' },
    { id: 'rejected', label: 'Ditolak' }
  ]

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const res = await bookingAPI.getAll({ status: activeFilter === 'all' ? undefined : activeFilter })
      setBookings(res.data.bookings)
    } catch (error) {
      toast.error('Gagal mengambil data booking')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [activeFilter])

  const handleConfirm = async (id) => {
    try {
      await bookingAPI.confirm(id)
      toast.success('Booking berhasil dikonfirmasi')
      fetchBookings()
    } catch (error) {
      toast.error('Gagal konfirmasi booking')
    }
  }

  const handleReject = async (id) => {
    try {
      await bookingAPI.reject(id)
      toast.success('Booking berhasil ditolak')
      fetchBookings()
    } catch (error) {
      toast.error('Gagal menolak booking')
    }
  }

  const columns = [
    { header: 'No. Booking', accessor: 'bookingCode', cellClassName: 'font-mono font-bold text-primary' },
    { 
      header: 'User', 
      render: (row) => (
        <div>
          <p className="font-medium">{row.userName}</p>
          <p className="text-xs text-text-muted">{row.userPhone}</p>
        </div>
      )
    },
    { header: 'Lapangan', accessor: 'courtName' },
    { 
      header: 'Jadwal', 
      render: (row) => (
        <div>
          <p>{row.date}</p>
          <p className="text-xs text-text-muted">{row.startTime} - {row.endTime} ({row.duration}j)</p>
        </div>
      )
    },
    { header: 'Total', render: (row) => `Rp ${row.totalPrice.toLocaleString('id-ID')}` },
    { header: 'Status', render: (row) => <Badge status={row.status} /> },
    { 
      header: 'Aksi', 
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.status === 'pending' && (
            <>
              <button onClick={() => handleConfirm(row.id)} className="p-1.5 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white rounded transition-colors cursor-pointer" title="Konfirmasi">
                <CheckCircle className="w-4 h-4" />
              </button>
              <button onClick={() => handleReject(row.id)} className="p-1.5 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded transition-colors cursor-pointer" title="Tolak">
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}
          <button onClick={() => setDetailModal({ isOpen: true, data: row })} className="p-1.5 bg-bg-elevated text-text-secondary hover:text-text-primary rounded transition-colors cursor-pointer" title="Detail">
            <Eye className="w-4 h-4" />
          </button>
        </div>
      ) 
    },
  ]

  return (
    <PageWrapper className="p-6 ml-64 min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Manajemen Booking</h1>
          <p className="text-text-secondary text-sm">Kelola semua pesanan lapangan di sini.</p>
        </div>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Cari booking..."
            className="w-full bg-bg-elevated border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-border-active transition-all"
          />
        </div>
      </div>

      <div className="flex gap-2 mb-6 border-b border-border pb-px">
        {filters.map(filter => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 transition-colors cursor-pointer",
              activeFilter === filter.id
                ? "border-primary text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary hover:border-border"
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <Card className="p-0 overflow-hidden" hover={false}>
        <Table columns={columns} data={bookings} highlightPending />
      </Card>
      
      {/* Pagination dummy */}
      <div className="flex justify-between items-center mt-4 text-sm text-text-muted">
        <span>Menampilkan {bookings.length} data</span>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" disabled>Sebelumnya</Button>
          <Button variant="secondary" size="sm">Selanjutnya</Button>
        </div>
      </div>

      {/* Detail Modal */}
      <Modal
        isOpen={detailModal.isOpen}
        onClose={() => setDetailModal({ isOpen: false, data: null })}
        title="Detail Booking Penyewa"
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
                <p className="font-medium text-text-primary">{detailModal.data.date}</p>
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

            <div className="flex justify-end pt-4 gap-3">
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
