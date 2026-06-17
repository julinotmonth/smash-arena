import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format, parseISO, addHours } from 'date-fns'
import { id } from 'date-fns/locale'
import { Calendar, Clock, CreditCard, UploadCloud, Info, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/authStore'
import { bookingAPI } from '../../services/bookingService'
import { courtAPI } from '../../services/scheduleService'
import { timeSlots, durationOptions } from '../../constants/timeSlots'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import PageWrapper from '../../components/layout/PageWrapper'
import { cn } from '../../utils/cn'

// Custom file validation
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

const bookingSchema = z.object({
  fullName: z.string().min(2, 'Nama minimal 2 karakter'),
  phone: z.string().regex(/^08[0-9]{8,11}$/, 'Format HP tidak valid'),
  date: z.string().min(1, 'Pilih tanggal'),
  courtId: z.string().min(1, 'Pilih lapangan'),
  startTime: z.string().min(1, 'Pilih jam mulai'),
  duration: z.string().min(1, 'Pilih durasi'),
  paymentProof: z.any()
    .refine((files) => files?.length === 1, 'Bukti pembayaran wajib diupload')
    .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Ukuran maksimal 5MB`)
    .refine(
      (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      'Hanya format .jpg, .jpeg, .png dan .webp'
    ),
})

export default function BookingPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuthStore()

  const [previewImage, setPreviewImage] = useState(null)
  const [successModalOpen, setSuccessModalOpen] = useState(false)
  const [bookingResult, setBookingResult] = useState(null)
  const [courts, setCourts] = useState([])

  useEffect(() => {
    const fetchCourts = async () => {
      try {
        const res = await courtAPI.getAll()
        setCourts(res.data.courts)
      } catch (error) {
        console.error('Failed to fetch courts:', error)
      }
    }
    fetchCourts()
  }, [])

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      fullName: user?.name || '',
      phone: user?.phone || '',
      date: searchParams.get('date') || format(new Date(), 'yyyy-MM-dd'),
      courtId: searchParams.get('court') || '',
      startTime: searchParams.get('time') || '',
      duration: '1',
    }
  })

  // Watch values for order summary
  const watchCourtId = watch('courtId')
  const watchDate = watch('date')
  const watchStartTime = watch('startTime')
  const watchDuration = watch('duration')
  const watchPaymentProof = watch('paymentProof')

  // Calculate summary
  const selectedCourt = courts.find(c => c.id.toString() === watchCourtId)
  const durationNum = parseInt(watchDuration || '1')
  const totalPrice = selectedCourt ? selectedCourt.pricePerHour * durationNum : 0
  
  let endTimeLabel = '-'
  if (watchDate && watchStartTime) {
    try {
      const startDateTime = parseISO(`${watchDate}T${watchStartTime}:00`)
      const endDateTime = addHours(startDateTime, durationNum)
      endTimeLabel = format(endDateTime, 'HH:mm')
    } catch (e) {
      // Ignore invalid date
    }
  }

  // Filter time slots based on selected date
  const todayDate = format(new Date(), 'yyyy-MM-dd')
  const currentHour = new Date().getHours()
  const availableTimeSlots = timeSlots.filter(time => {
    if (watchDate === todayDate) {
      return parseInt(time.split(':')[0]) > currentHour
    }
    return true
  })

  // Handle image preview
  useEffect(() => {
    if (watchPaymentProof && watchPaymentProof.length > 0) {
      const file = watchPaymentProof[0]
      const objectUrl = URL.createObjectURL(file)
      setPreviewImage(objectUrl)
      return () => URL.revokeObjectURL(objectUrl)
    } else {
      setPreviewImage(null)
    }
  }, [watchPaymentProof])

  const onSubmit = async (data) => {
    try {
      // Create FormData
      const formData = new FormData()
      Object.keys(data).forEach(key => {
        if (key === 'paymentProof') {
          formData.append(key, data[key][0])
        } else {
          formData.append(key, data[key])
        }
      })
      formData.append('totalPrice', totalPrice)

      const response = await bookingAPI.create(formData)
      setBookingResult(response.data.booking)
      setSuccessModalOpen(true)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Terjadi kesalahan saat memproses booking')
    }
  }

  const handleFinish = () => {
    setSuccessModalOpen(false)
    navigate('/history')
  }

  return (
    <PageWrapper className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="font-display text-4xl mb-2">FORMULIR BOOKING</h1>
        <p className="text-text-secondary">Lengkapi data dan selesaikan pembayaran</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column - Form */}
        <div className="lg:col-span-2 space-y-6">
          <form id="booking-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Section 1: Detail Pemesanan */}
            <Card glow={false}>
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-black flex items-center justify-center text-sm font-bold">1</span>
                Detail Pemesanan
              </h2>
              
              <div className="grid sm:grid-cols-2 gap-5">
                <Input
                  label="Nama Lengkap"
                  placeholder="Nama sesuai KTP"
                  error={errors.fullName?.message}
                  {...register('fullName')}
                />
                <Input
                  label="Nomor WhatsApp"
                  placeholder="0812..."
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-5 mt-5">
                <Input
                  type="date"
                  label="Tanggal Booking"
                  min={format(new Date(), 'yyyy-MM-dd')}
                  icon={Calendar}
                  error={errors.date?.message}
                  {...register('date')}
                />
                
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-text-secondary">Pilih Lapangan</label>
                  <select 
                    className={cn(
                      "w-full bg-bg-elevated border border-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:ring-2 focus:ring-primary/40 focus:border-border-active transition-all",
                      errors.courtId && "border-red-500/50"
                    )}
                    {...register('courtId')}
                  >
                    <option value="">-- Pilih Lapangan --</option>
                    {courts.filter(c => c.isActive).map(c => (
                      <option key={c.id} value={c.id}>{c.name} (Rp {c.pricePerHour.toLocaleString('id-ID')}/jam)</option>
                    ))}
                  </select>
                  {errors.courtId && <p className="text-xs text-red-400 mt-1">{errors.courtId.message}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5 mt-5">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-text-secondary">Jam Mulai</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <select 
                      className={cn(
                        "w-full bg-bg-elevated border border-border rounded-xl pl-10 pr-4 py-3 text-sm text-text-primary outline-none focus:ring-2 focus:ring-primary/40 focus:border-border-active transition-all",
                        errors.startTime && "border-red-500/50"
                      )}
                      {...register('startTime')}
                    >
                      <option value="">-- Jam --</option>
                      {availableTimeSlots.map(time => (
                        <option key={time} value={time}>{time} WIB</option>
                      ))}
                    </select>
                  </div>
                  {errors.startTime && <p className="text-xs text-red-400 mt-1">{errors.startTime.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">Durasi</label>
                  <div className="flex gap-3">
                    {durationOptions.map(opt => (
                      <label key={opt.value} className="flex-1 cursor-pointer">
                        <input type="radio" value={opt.value} className="peer sr-only" {...register('duration')} />
                        <div className="text-center py-2.5 rounded-xl border border-border bg-bg-elevated text-sm font-medium text-text-secondary peer-checked:bg-primary/10 peer-checked:border-primary peer-checked:text-primary transition-all">
                          {opt.label}
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.duration && <p className="text-xs text-red-400 mt-1">{errors.duration.message}</p>}
                </div>
              </div>
            </Card>

            {/* Section 2: Pembayaran */}
            <Card glow={false}>
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-black flex items-center justify-center text-sm font-bold">2</span>
                Pembayaran via QRIS
              </h2>

              <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                <div className="bg-white p-4 rounded-2xl shrink-0">
                  {/* Dummy QRIS Image Placeholder */}
                  <div className="w-48 h-48 bg-gray-200 border-4 border-black border-dashed flex flex-col items-center justify-center text-black">
                    <span className="font-bold text-lg">QRIS</span>
                    <span className="text-xs font-mono mt-1">SMASHARENA</span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-4">
                  <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-sm text-blue-200 flex items-start gap-3">
                    <Info className="w-5 h-5 shrink-0 mt-0.5" />
                    <p>Silakan scan QRIS di samping menggunakan aplikasi m-Banking atau e-Wallet Anda (Gopay, OVO, Dana, dll).</p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-text-secondary">Upload Bukti Transfer</label>
                    
                    <label className={cn(
                      "flex flex-col items-center justify-center w-full h-40 rounded-xl border-2 border-dashed cursor-pointer transition-all bg-bg-elevated",
                      errors.paymentProof ? "border-red-500/50 hover:bg-red-500/5" : "border-border hover:border-primary/50 hover:bg-primary/5",
                      previewImage && "p-2"
                    )}>
                      {previewImage ? (
                        <div className="relative w-full h-full">
                          <img src={previewImage} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center rounded-lg transition-opacity">
                            <span className="text-sm font-medium text-white">Ganti Foto</span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <UploadCloud className="w-8 h-8 text-text-muted mb-3" />
                          <p className="mb-1 text-sm text-text-secondary"><span className="font-semibold text-primary">Klik untuk upload</span></p>
                          <p className="text-xs text-text-muted">PNG, JPG, WEBP (Max 5MB)</p>
                        </div>
                      )}
                      <input type="file" className="hidden" accept="image/jpeg, image/png, image/webp" {...register('paymentProof')} />
                    </label>
                    {errors.paymentProof && <p className="text-xs text-red-400 mt-1">{errors.paymentProof.message}</p>}
                  </div>
                </div>
              </div>
            </Card>

          </form>
        </div>

        {/* Right Column - Order Summary Sticky */}
        <div>
          <div className="sticky top-24">
            <Card glow className="border-primary/20">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2 border-b border-border pb-4">
                <CreditCard className="w-5 h-5 text-primary" /> Ringkasan Pesanan
              </h3>

              <div className="space-y-4 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Tanggal</span>
                  <span className="font-medium text-text-primary text-right">
                    {watchDate ? format(parseISO(watchDate), 'EEEE, d MMM yyyy', { locale: id }) : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Lapangan</span>
                  <span className="font-medium text-text-primary">{selectedCourt?.name || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Waktu</span>
                  <span className="font-mono text-primary font-medium">
                    {watchStartTime ? `${watchStartTime} - ${endTimeLabel}` : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Durasi</span>
                  <span className="font-medium text-text-primary">{durationNum} Jam</span>
                </div>
              </div>

              <div className="border-t border-border border-dashed pt-4 mb-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Harga/Jam</span>
                  <span>{selectedCourt ? `Rp ${selectedCourt.pricePerHour.toLocaleString('id-ID')}` : '-'}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="font-semibold text-text-primary text-base">Total Bayar</span>
                  <span className="text-xl font-bold text-accent-yellow">
                    Rp {totalPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <Button 
                type="submit" 
                form="booking-form" 
                className="w-full shadow-primary/20" 
                size="lg"
                loading={isSubmitting}
              >
                Konfirmasi Booking &rarr;
              </Button>

              <p className="text-xs text-center text-text-muted mt-4">
                Booking akan dikonfirmasi admin setelah pembayaran diverifikasi (maks. 15 menit)
              </p>
            </Card>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <Modal isOpen={successModalOpen} onClose={handleFinish} size="sm">
        <div className="text-center py-4">
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            transition={{ type: "spring", delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </motion.div>
          
          <h3 className="text-2xl font-bold mb-2">Booking Berhasil!</h3>
          <p className="text-text-secondary mb-6 text-sm">
            Bukti pembayaran Anda sedang diverifikasi oleh admin.
          </p>

          <div className="bg-bg-elevated rounded-xl p-4 mb-6 text-left border border-border">
            <p className="text-xs text-text-muted mb-1">Nomor Booking</p>
            <p className="font-mono font-bold text-lg text-primary tracking-wider">
              {bookingResult?.bookingCode}
            </p>
          </div>

          <Button onClick={handleFinish} className="w-full">
            Lihat Riwayat Saya
          </Button>
        </div>
      </Modal>

    </PageWrapper>
  )
}
