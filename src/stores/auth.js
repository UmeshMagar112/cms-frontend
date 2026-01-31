import { defineStore } from 'pinia'
import { api } from 'boot/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token'),
    role: localStorage.getItem('role'),
  }),

  actions: {
    // --------------------
    // Register
    // --------------------
    async register(payload) {
      try {
        const res = await api.post('/register', payload)
        return res.data
      } catch (err) {
        console.error('Registration failed:', err.response?.data || err)
        throw err
      }
    },

    async login(payload) {
      try {
        const loginData = {
          password: payload.password,
        }
        
        // Add email or phone based on what's provided
        if (payload.email) {
          loginData.email = payload.email
        }
        if (payload.phone) {
          loginData.phone = payload.phone
        }

        const res = await api.post('/login', loginData)

        // Save state
        this.user = res.data.user
        this.token = res.data.token
        this.role = res.data.role

        localStorage.setItem('token', this.token)
        localStorage.setItem('role', this.role)

        // Attach token globally
        api.defaults.headers.common.Authorization = `Bearer ${this.token}`

        return true 
      } catch (err) {
        console.error('Login failed:', err.response?.data || err)
        return false 
      }
    },

    // Logout
    async logout() {
      try {
        await api.post('/logout')
      } catch (err) {
        // even if backend fails, we still logout locally
        console.warn('Logout API failed:', err.response?.data)
      } finally {
        this.user = null
        this.token = null
        this.role = null

        localStorage.removeItem('token')
        localStorage.removeItem('role')

        delete api.defaults.headers.common.Authorization
      }
    },

    initialize() {
      const token = localStorage.getItem('token')
      const role = localStorage.getItem('role')

      if (token) {
        this.token = token
        this.role = role
        api.defaults.headers.common.Authorization = `Bearer ${token}`
      }
    },
  },
})
