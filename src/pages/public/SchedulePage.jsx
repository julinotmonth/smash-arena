import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { format, addDays, startOfWeek, subWeeks, addWeeks } from 'date-fns'
import { id } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, X, Loader2 } from 'lucide-react'
import PageWrapper from '../../components/layout/PageWrapper'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import { scheduleAPI, courtAPI } from '../../services/scheduleService'
import { timeSlots } from '../../constants/timeSlots'
import { statusConfig } from '../../constants/statusConfig'
import { cn } from '../../utils/cn'

export default function SchedulePage() {
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [scheduleData, setScheduleData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedSlot, setSelectedSlot] = useState(null)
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

  // Generate days for the week picker
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(currentWeek, i))

  const fetchSchedule = async (date) => {
    setLoading(true)
    try {
      const formattedDate = format(date, 'yyyy-MM-dd')
      const response = await scheduleAPI.getAvailability(formattedDate)
      setScheduleData(response.data.schedule)
    } catch (error) {
      console.error('Failed to fetch schedule:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSchedule(selectedDate)
  }, [selectedDate])

  const handlePrevWeek = () => setCurrentWeek(subWeeks(currentWeek, 1))
  const handleNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1))

  const handleSlotClick = (courtId, time, status) => {
    if (status !== 'available') return
    const court = courts.find(c => c.id === courtId)
    setSelectedSlot({ court, time, date: selectedDate })
  }

  const handleContinueBooking = () => {
    if (!selectedSlot) return
    const params = new URLSearchParams({
      date: format(selectedSlot.date, 'yyyy-MM-dd'),
      court: selectedSlot.court.id,
      time: selectedSlot.time
    })
    navigate(`/booking?${params.toString()}`)
  }

  return (
    <PageWrapper className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header & Date Picker */}
      <div className="mb-8">
        <h1 className="font-display text-4xl mb-2">JADWAL LAPANGAN</h1>
        <p className="text-text-secondary">Cek ketersediaan real-time · SmashArena Badminton</p>
      </div>

      <Card className="mb-8 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">{format(currentWeek, 'MMMM yyyy', { locale: id })}</h2>
          <div className="flex gap-2">
            <button onClick={handlePrevWeek} className="p-2 hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={handleNextWeek} className="p-2 hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map(day => {
            const isSelected = format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
            const isToday = format(day, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
            return (
              <button
                key={day.toISOString()}
                onClick={() => { setSelectedDate(day); setSelectedSlot(null) }}
                className={cn(
                  'flex flex-col items-center p-3 rounded-xl transition-all cursor-pointer border',
                  isSelected 
                    ? 'bg-primary text-black border-primary shadow-lg shadow-primary/20' 
                    : 'bg-bg-elevated border-border hover:border-primary/50 text-text-secondary',
                  isToday && !isSelected && 'border-primary/50 text-primary'
                )}
              >
                <span className="text-xs mb-1">{format(day, 'EEE', { locale: id })}</span>
                <span className={cn("text-lg font-bold", isSelected ? 'text-black' : 'text-text-primary')}>
                  {format(day, 'd')}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-6 text-sm">
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500" />Tersedia</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500" />Terisi</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500" />Pending</div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gray-500/20 border border-gray-500" />Tutup</div>
      </div>

      {/* Grid Schedule */}
      <div className="relative overflow-x-auto rounded-xl border border-border bg-bg-surface">
        {loading && (
          <div className="absolute inset-0 z-10 bg-bg-surface/50 backdrop-blur-sm flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}
        <table className="w-full text-sm min-w-[800px]">
          <thead>
            <tr className="bg-bg-elevated border-b border-border">
              <th className="p-4 text-left font-semibold sticky left-0 bg-bg-elevated z-20 w-24">Waktu</th>
              {courts.map(court => (
                <th key={court.id} className="p-4 text-center font-semibold">
                  {court.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {timeSlots.map(time => (
              <tr key={time} className="hover:bg-white/[0.02] transition-colors">
                <td className="p-4 font-mono text-text-secondary sticky left-0 bg-bg-surface z-10">
                  {time}
                </td>
                {courts.map(court => {
                  const slot = scheduleData?.[court.id]?.[time]
                  const status = slot?.status || 'closed'
                  const isAvailable = status === 'available'
                  
                  let cellClass = "bg-gray-500/10 border-gray-500/20 text-gray-400" // closed default
                  if (status === 'available') cellClass = "bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500/20 hover:scale-[1.02] cursor-pointer"
                  if (status === 'booked') cellClass = "bg-red-500/10 border-red-500/30 text-red-400 opacity-50 cursor-not-allowed"
                  if (status === 'pending') cellClass = "bg-yellow-500/10 border-yellow-500/30 text-yellow-400 opacity-70 cursor-not-allowed"

                  return (
                    <td key={`${court.id}-${time}`} className="p-2 text-center">
                      <div 
                        onClick={() => handleSlotClick(court.id, time, status)}
                        className={cn(
                          "h-12 flex items-center justify-center rounded-lg border transition-all duration-200 text-xs font-medium",
                          cellClass,
                          selectedSlot?.court.id === court.id && selectedSlot?.time === time && "ring-2 ring-primary ring-offset-2 ring-offset-bg-surface"
                        )}
                        title={statusConfig[status]?.label}
                      >
                        {status === 'available' ? 'Tersedia' : statusConfig[status]?.label}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Quick Book Panel */}
      <AnimatePresence>
        {selectedSlot && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSlot(null)}
              className="fixed inset-0 z-40 bg-black/20 lg:hidden"
            />
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 lg:left-auto lg:top-0 lg:bottom-0 lg:right-0 lg:w-96 bg-bg-surface border-t lg:border-t-0 lg:border-l border-border p-6 shadow-2xl z-50 flex flex-col"
            >
              <div className="flex items-center justify-between mb-6 lg:mt-20">
                <h3 className="font-semibold text-lg">Booking Cepat</h3>
                <button onClick={() => setSelectedSlot(null)} className="p-1 hover:bg-white/10 rounded-md cursor-pointer">
                  <X className="w-5 h-5 text-text-muted" />
                </button>
              </div>

              <div className="space-y-4 flex-1">
                <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                  <p className="text-sm text-text-secondary mb-1">Lapangan</p>
                  <p className="font-semibold text-text-primary text-lg">{selectedSlot.court.name}</p>
                </div>
                <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                  <p className="text-sm text-text-secondary mb-1">Tanggal & Waktu</p>
                  <p className="font-semibold text-text-primary">
                    {format(selectedSlot.date, 'EEEE, d MMMM yyyy', { locale: id })}
                  </p>
                  <p className="font-semibold text-primary font-mono mt-1">
                    {selectedSlot.time} WIB
                  </p>
                </div>
                <div className="bg-bg-elevated p-4 rounded-xl border border-border">
                  <p className="text-sm text-text-secondary mb-1">Harga per Jam</p>
                  <p className="font-semibold text-text-primary">Rp {selectedSlot.court.pricePerHour.toLocaleString('id-ID')}</p>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-border">
                <Button onClick={handleContinueBooking} className="w-full" size="lg">
                  Lanjutkan Booking
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </PageWrapper>
  )
}
