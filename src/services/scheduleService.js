import api from './api'
import { courts } from '../constants/courts'
import { timeSlots } from '../constants/timeSlots'

import { format } from 'date-fns'

const USE_MOCK = true

const getMockCourts = () => {
  const stored = localStorage.getItem('mockCourts')
  if (stored) return JSON.parse(stored)
  // Base courts
  const initialData = courts.map(c => ({ ...c, isActive: true }))
  localStorage.setItem('mockCourts', JSON.stringify(initialData))
  return initialData
}

const saveMockCourts = (data) => {
  localStorage.setItem('mockCourts', JSON.stringify(data))
}

const getMockBookings = () => {
  const stored = localStorage.getItem('mockBookings')
  return stored ? JSON.parse(stored) : []
}

function generateMockSchedule(date) {
  const schedule = {}
  const mockCourts = getMockCourts()
  const bookings = getMockBookings()
  
  const todayDate = format(new Date(), 'yyyy-MM-dd')
  const currentHour = new Date().getHours()

  mockCourts.forEach(court => {
    schedule[court.id] = {}
    timeSlots.forEach(slot => {
      const slotHour = parseInt(slot.split(':')[0])
      let status = 'available'
      
      // Check if court is disabled
      if (!court.isActive) {
        status = 'closed'
      } else {
        // Check past times
        if (date < todayDate) {
          status = 'closed'
        } else if (date === todayDate && slotHour <= currentHour) {
          status = 'closed'
        } else {
          // Check actual bookings
          const booking = bookings.find(b => {
            if (b.status === 'rejected' || b.status === 'cancelled') return false
            const bStart = parseInt(b.startTime.split(':')[0])
            const bEnd = bStart + b.duration
            return b.date === date && b.courtId === court.id && slotHour >= bStart && slotHour < bEnd
          })
          
          if (booking) {
            status = booking.status === 'confirmed' ? 'booked' : 'pending'
          }
        }
      }

      schedule[court.id][slot] = {
        courtId: court.id,
        time: slot,
        date,
        status,
        bookedBy: status === 'booked' ? 'User' : null,
      }
    })
  })
  return schedule
}

export const scheduleAPI = {
  getAvailability: async (date) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 500))
      return { data: { schedule: generateMockSchedule(date), date } }
    }
    return api.get('/schedule', { params: { date } })
  },

  updateSlot: async (data) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 400))
      return { data: { message: 'Slot updated' } }
    }
    return api.post('/schedule/update', data)
  },
}

export const courtAPI = {
  getAll: async () => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 300))
      return { data: { courts: getMockCourts() } }
    }
    return api.get('/courts')
  },

  update: async (id, data) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 400))
      const mCourts = getMockCourts()
      const idx = mCourts.findIndex(c => c.id === id)
      if (idx !== -1) {
        mCourts[idx] = { ...mCourts[idx], ...data }
        saveMockCourts(mCourts)
      }
      return { data: { message: 'Court updated' } }
    }
    return api.patch(`/courts/${id}`, data)
  },
}
