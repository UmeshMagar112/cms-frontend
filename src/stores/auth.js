import { defineStore } from 'pinia'
import { api } from 'boot/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    role: localStorage.getItem('role') || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isCompany: (state) => state.role === 'company',
    isJobseeker: (state) => state.role === 'jobseeker',
    isAdmin: (state) => state.role === 'admin',
  },

  actions: {
    // --------------------
    // Register
    // --------------------
    async register(payload) {
      try {
        const res = await api.post('/register', payload)
        return { success: true, data: res.data }
      } catch (err) {
        console.error('Registration failed:', err.response?.data || err)
        const message = err.response?.data?.message || 'Registration failed'
        return { success: false, message }
      }
    },

    // --------------------
    // Login
    // --------------------
    async login(payload) {
      try {
        const res = await api.post('/login', {
          email: payload.email,
          password: payload.password,
        })

        // Save state
        this.user = res.data.user
        this.token = res.data.token
        this.role = res.data.role

        // Save to localStorage
        localStorage.setItem('user', JSON.stringify(res.data.user))
        localStorage.setItem('token', this.token)
        localStorage.setItem('role', this.role)

        // Attach token to all future requests
        api.defaults.headers.common.Authorization = `Bearer ${this.token}`

        return { success: true, data: res.data }
      } catch (err) {
        console.error('Login failed:', err.response?.data || err)
        
        const message = err.response?.data?.error 
          || err.response?.data?.message 
          || 'Login failed'
        
        return { success: false, message }
      }
    },

    // --------------------
    // Logout
    // --------------------
    async logout() {
      try {
        await api.post('/logout')
      } catch (err) {
        console.warn('Logout API failed:', err.response?.data)
      } finally {
        // Clear state
        this.user = null
        this.token = null
        this.role = null

        // Clear localStorage
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        localStorage.removeItem('role')

        // Remove auth header
        delete api.defaults.headers.common.Authorization
      }
    },

    // --------------------
    // Initialize (on app load)
    // --------------------
    initialize() {
      const token = localStorage.getItem('token')
      const role = localStorage.getItem('role')
      const user = localStorage.getItem('user')

      if (token && role && user) {
        this.token = token
        this.role = role
        this.user = JSON.parse(user)
        api.defaults.headers.common.Authorization = `Bearer ${token}`
      }
    },
  },
})