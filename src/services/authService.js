import api from './api'

// Mock data untuk development tanpa backend
const mockUser = { id: 1, name: 'Ahmad Rizky', email: 'ahmad@gmail.com', phone: '081234567890', role: 'user' }
const mockAdmin = { id: 99, name: 'Admin SmashArena', email: 'admin@smasharena.com', phone: '081200000000', role: 'admin' }

const USE_MOCK = true

export const authAPI = {
  login: async (data) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 800))
      if (data.email === 'admin@smasharena.com' && data.password === 'admin123') {
        return { data: { user: mockAdmin, token: 'mock-admin-token' } }
      }
      if (data.password === 'password') {
        return { data: { user: { ...mockUser, email: data.email }, token: 'mock-user-token' } }
      }
      throw { response: { status: 401, data: { message: 'Email atau password salah' } } }
    }
    return api.post('/auth/login', data)
  },

  register: async (data) => {
    if (USE_MOCK) {
      await new Promise(r => setTimeout(r, 1000))
      return { data: { user: { ...mockUser, name: data.fullName, email: data.email, phone: data.phone }, token: 'mock-token' } }
    }
    return api.post('/auth/register', data)
  },

  me: async () => {
    if (USE_MOCK) {
      return { data: { user: mockUser } }
    }
    return api.get('/auth/me')
  },
}
