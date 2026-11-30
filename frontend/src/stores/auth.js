import { defineStore } from 'pinia'
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json'
  }
})

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: '',
    currentPage: 'login',
    isLoading: false
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user),
    isAdmin: (state) => (state.user?.userType || '').toLowerCase() === 'admin',
    fullName: (state) => {
      if (!state.user) return 'Guest Fan'
      return `${state.user.firstName || ''} ${state.user.lastName || ''}`.trim() || 'KpopCebu Member'
    },
    memberStatus: (state) => (state.user?.memberStatus || 'inactive').toLowerCase(),
    isMemberActive: (state) => (state.user?.memberStatus || 'inactive').toLowerCase() === 'active',
    memberPassLabel: (state) =>
      (state.user?.memberStatus || 'inactive').toLowerCase() === 'active'
        ? 'Active Member Pass'
        : 'Inactive Member Pass'
  },

  actions: {
    restoreSession() {
      const savedToken =
        localStorage.getItem('kpopcebu_token') || sessionStorage.getItem('kpopcebu_token') || ''
      const savedUser =
        localStorage.getItem('kpopcebu_user') || sessionStorage.getItem('kpopcebu_user')

      if (savedToken && savedUser) {
        try {
          this.token = savedToken
          this.user = JSON.parse(savedUser)
          this.currentPage = 'home'
        } catch (err) {
          console.error('Failed to restore session:', err)
          this.clearStorage()
        }
      } else {
        this.currentPage = 'login'
      }
    },

    setPage(targetPage) {
      const safePage = targetPage === 'admin' && !this.isAdmin ? 'home' : targetPage
      this.isLoading = true
      setTimeout(() => {
        this.currentPage = safePage
        this.isLoading = false
      }, 600)
    },

    async register(payload) {
      const { data } = await api.post('/auth/register', payload)
      return data
    },

    async login({ email, password, rememberMe }) {
      const { data } = await api.post('/auth/login', {
        email,
        password,
        rememberMe
      })

      this.token = data.token || ''
      this.user = data.user || null

      this.clearStorage()
      const storage = rememberMe ? localStorage : sessionStorage
      if (this.token) {
        storage.setItem('kpopcebu_token', this.token)
      }
      if (this.user) {
        storage.setItem('kpopcebu_user', JSON.stringify(this.user))
      }

      return data
    },

    async refreshUserProfile() {
      if (!this.token) return null

      const { data } = await api.get('/auth/me', {
        headers: {
          Authorization: `Bearer ${this.token}`
        }
      })

      if (data.user) {
        this.user = data.user
        const storage = localStorage.getItem('kpopcebu_token')
          ? localStorage
          : sessionStorage
        storage.setItem('kpopcebu_user', JSON.stringify(this.user))
      }

      return data.user
    },

    clearStorage() {
      localStorage.removeItem('kpopcebu_token')
      localStorage.removeItem('kpopcebu_user')
      sessionStorage.removeItem('kpopcebu_token')
      sessionStorage.removeItem('kpopcebu_user')
    },

    logout() {
      this.clearStorage()
      this.token = ''
      this.user = null
      this.setPage('login')
    }
  }
})