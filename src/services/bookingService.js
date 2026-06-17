import api from './api'
import { format, addDays } from 'date-fns'
import { notificationAPI } from './notificationService'

const USE_MOCK = true

// Generate mock bookings
const statuses = ['confirmed', 'pending', 'waiting_payment', 'rejected']
const names = ['Ahmad Rizky', 'Budi Santoso', 'Citra Dewi', 'Diana Putri', 'Eko Prasetyo', 'Fajar Nugroho', 'Gita Savitri', 'Hadi Wijaya']

function generateMockBookings(count = 25) {
  const bookings = []
  for (let i = 0; i < count; i++) {
    const date = addDays(new Date(), -Math.floor(Math.random() * 14) + 3)
    const startHour = 6 + Math.floor(Math.random() * 15)
    const duration = Math.floor(Math.random() * 3) + 1
    bookings.push({
      id: i + 1,
      bookingCode: `EG-${format(date, 'yyyyMMdd')}-${String(i + 1).padStart(4, '0')}`,
      userName: names[Math.floor(Math.random() * names.length)],
      userPhone: `0812${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      courtId: Math.floor(Math.random() * 6) + 1,
      courtName: `Lapangan ${Math.floor(Math.random() * 6) + 1}`,
      date: format(date, 'yyyy-MM-dd'),
      startTime: `${String(startHour).padStart(2, '0')}:00`,
      endTime: `${String(startHour + duration).padStart(2, '0')}:00`,
      duration,
      totalPrice: duration * 50000,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      paymentProof: null,
      createdAt: date.toISOString(),
    })
  }
  return bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

const getMockBookings = () => {
  const stored = localStorage.getItem('mockBookings')
  if (stored) return JSON.parse(stored)
  const initialData = generateMockBookings()
  localStorage.setItem('mockBookings', JSON.stringify(initialData))
  return initialData
}

const saveMockBookings = (data) => {
  localStorage.setItem('mockBookings', JSON.stringify(data))
}

export const bookingAPI = {
  create: async (data) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 1200))
      
      const bookings = getMockBookings()
      
      // Parse formData if needed
      const bookingData = data instanceof FormData ? Object.fromEntries(data.entries()) : data
      
      const courtNameMap = { '1': 'Lapangan 1', '2': 'Lapangan 2', '3': 'Lapangan 3', '4': 'Lapangan 4', '5': 'Lapangan 5', '6': 'Lapangan 6' }
      const durationNum = parseInt(bookingData.duration || '1')
      const startHour = parseInt(bookingData.startTime.split(':')[0])
      
      const newBooking = {
        id: bookings.length > 0 ? Math.max(...bookings.map(b => b.id)) + 1 : 1,
        bookingCode: `EG-${format(new Date(), 'yyyyMMdd')}-${String(bookings.length + 1).padStart(4, '0')}`,
        userName: bookingData.fullName || 'User',
        userPhone: bookingData.phone || '-',
        courtId: parseInt(bookingData.courtId || '1'),
        courtName: courtNameMap[bookingData.courtId] || 'Lapangan',
        date: bookingData.date,
        startTime: bookingData.startTime,
        endTime: `${String(startHour + durationNum).padStart(2, '0')}:00`,
        duration: durationNum,
        totalPrice: parseInt(bookingData.totalPrice || durationNum * 50000),
        status: 'waiting_payment',
        paymentProof: null, // Dummy proof
        createdAt: new Date().toISOString(),
      }
      
      bookings.unshift(newBooking)
      saveMockBookings(bookings)
      
      // Add Admin notification
      notificationAPI.add('admin', `User ${newBooking.userName} memesan ${newBooking.courtName} pada ${newBooking.date} jam ${newBooking.startTime}.`)
      
      return { data: { booking: newBooking } }
    }
    return api.post('/bookings', data, { headers: { 'Content-Type': 'multipart/form-data' } })
  },

  getMyBookings: async (params) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 600))
      let filtered = [...getMockBookings()]
      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(b => b.status === params.status)
      }
      if (params?.search) {
        const s = params.search.toLowerCase()
        filtered = filtered.filter(b => b.bookingCode.toLowerCase().includes(s) || b.date.includes(s))
      }
      const page = params?.page || 1
      const limit = params?.limit || 10
      const start = (page - 1) * limit
      return { data: { bookings: filtered.slice(start, start + limit), total: filtered.length, page, totalPages: Math.ceil(filtered.length / limit) } }
    }
    return api.get('/bookings/my', { params })
  },

  getAll: async (params) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 600))
      let filtered = [...getMockBookings()]
      if (params?.status && params.status !== 'all') {
        filtered = filtered.filter(b => b.status === params.status)
      }
      const page = params?.page || 1
      const limit = params?.limit || 10
      const start = (page - 1) * limit
      return { data: { bookings: filtered.slice(start, start + limit), total: filtered.length, page, totalPages: Math.ceil(filtered.length / limit) } }
    }
    return api.get('/bookings', { params })
  },

  confirm: async (id) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 500))
      const bookings = getMockBookings()
      const idx = bookings.findIndex(b => b.id === id)
      if (idx !== -1) {
        bookings[idx].status = 'confirmed'
        saveMockBookings(bookings)
        // Add User notification
        notificationAPI.add('user', `Hore! Booking Anda (${bookings[idx].bookingCode}) untuk ${bookings[idx].courtName} telah dikonfirmasi.`)
      }
      return { data: { message: 'Booking dikonfirmasi' } }
    }
    return api.patch(`/bookings/${id}/confirm`)
  },

  reject: async (id) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 500))
      const bookings = getMockBookings()
      const idx = bookings.findIndex(b => b.id === id)
      if (idx !== -1) {
        bookings[idx].status = 'rejected'
        saveMockBookings(bookings)
        // Add User notification
        notificationAPI.add('user', `Maaf, Booking Anda (${bookings[idx].bookingCode}) dibatalkan atau ditolak admin.`)
      }
      return { data: { message: 'Booking ditolak' } }
    }
    return api.patch(`/bookings/${id}/reject`)
  },
}
