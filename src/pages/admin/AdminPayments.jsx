import { useState, useEffect } from 'react'
import { Check, X, Image as ImageIcon, Search } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { bookingAPI } from '../../services/bookingService'
import PageWrapper from '../../components/layout/PageWrapper'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import { cn } from '../../utils/cn'

export default function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(null)
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, data: null, action: null })

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    setLoading(true)
    try {
      const res = await bookingAPI.getAll({ status: 'waiting_payment' })
      // mock adding a dummy image for demo
      const data = res.data.bookings.map(b => ({
        ...b,
        paymentProofUrl: 'https://images.unsplash.com/photo-1616075677943-4e0abecde666?w=400&q=80' // dummy invoice image
      }))
      setPayments(data)
    } catch (error) {
      toast.error('Gagal memuat data pembayaran')
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async () => {
    const { data, action } = confirmModal
    try {
      if (action === 'confirm') {
        await bookingAPI.confirm(data.id)
        toast.success(`Pembayaran ${data.bookingCode} dikonfirmasi`)
      } else {
        await bookingAPI.reject(data.id)
        toast.success(`Pembayaran ${data.bookingCode} ditolak`)
      }
      setConfirmModal({ isOpen: false, data: null, action: null })
      fetchPayments()
    } catch (error) {
      toast.error('Terjadi kesalahan')
    }
  }

  return (
    <PageWrapper className="p-6 ml-64 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary mb-1">Konfirmasi Pembayaran</h1>
        <p className="text-text-secondary text-sm">Verifikasi bukti transfer dari pengguna.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {payments.map(payment => (
          <Card key={payment.id} className="p-0 overflow-hidden flex flex-col sm:flex-row h-full">
            {/* Image Thumbnail */}
            <div 
              className="sm:w-48 h-48 sm:h-auto bg-bg-elevated relative cursor-pointer group shrink-0"
              onClick={() => setSelectedImage(payment.paymentProofUrl)}
            >
              <img 
                src={payment.paymentProofUrl} 
                alt="Bukti Transfer" 
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <ImageIcon className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Info */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="font-mono font-bold text-primary tracking-wide">
                    {payment.bookingCode}
                  </span>
                  <span className="text-xs text-text-muted">{payment.date}</span>
                </div>
                <h3 className="font-semibold text-text-primary">{payment.userName}</h3>
                <p className="text-sm text-text-secondary mb-4">{payment.courtName} · {payment.startTime}</p>
                <div className="text-lg font-bold text-accent-yellow mb-4">
                  Rp {payment.totalPrice.toLocaleString('id-ID')}
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  className="flex-1" 
                  size="sm"
                  onClick={() => setConfirmModal({ isOpen: true, data: payment, action: 'confirm' })}
                >
                  <Check className="w-4 h-4" /> Konfirmasi
                </Button>
                <Button 
                  variant="danger" 
                  className="flex-1" 
                  size="sm"
                  onClick={() => setConfirmModal({ isOpen: true, data: payment, action: 'reject' })}
                >
                  <X className="w-4 h-4" /> Tolak
                </Button>
              </div>
            </div>
          </Card>
        ))}

        {payments.length === 0 && !loading && (
          <div className="col-span-full py-20 text-center">
            <Check className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-secondary">Tidak ada pembayaran tertunda</h3>
            <p className="text-sm text-text-muted">Semua pembayaran telah diverifikasi.</p>
          </div>
        )}
      </div>

      {/* Image Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
            <button 
              className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white cursor-pointer transition-colors"
              onClick={() => setSelectedImage(null)}
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={selectedImage} 
              alt="Zoomed" 
              className="max-w-full max-h-[90vh] object-contain rounded-xl"
            />
          </div>
        )}
      </AnimatePresence>

      {/* Confirm Modal */}
      <Modal 
        isOpen={confirmModal.isOpen} 
        onClose={() => setConfirmModal({ isOpen: false, data: null, action: null })}
        size="sm"
      >
        <div className="text-center py-2">
          <div className={cn(
            "w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4",
            confirmModal.action === 'confirm' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
          )}>
            {confirmModal.action === 'confirm' ? <Check className="w-8 h-8" /> : <X className="w-8 h-8" />}
          </div>
          <h3 className="text-xl font-bold mb-2">
            {confirmModal.action === 'confirm' ? 'Konfirmasi Pembayaran?' : 'Tolak Pembayaran?'}
          </h3>
          <p className="text-text-secondary text-sm mb-6">
            Aksi ini akan mengubah status booking <span className="font-mono font-bold text-primary">{confirmModal.data?.bookingCode}</span>.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setConfirmModal({ isOpen: false, data: null, action: null })}>Batal</Button>
            <Button 
              className="flex-1" 
              variant={confirmModal.action === 'confirm' ? 'primary' : 'danger'}
              onClick={handleAction}
            >
              Ya, {confirmModal.action === 'confirm' ? 'Konfirmasi' : 'Tolak'}
            </Button>
          </div>
        </div>
      </Modal>

    </PageWrapper>
  )
}
