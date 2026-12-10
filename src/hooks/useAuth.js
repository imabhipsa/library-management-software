import { create } from 'zustand'
import { authService } from '../services/authService'

const useAuthStore = create((set) => ({
  isAuthenticated: false,
  user: null,
  loading: true,
  error: null,

  initialize: async () => {
    try {
      const unsubscribe = authService.onAuthStateChanged((user) => {
        set({
          isAuthenticated: !!user,
          user,
          loading: false,
          error: null
        })
      })

      return () => unsubscribe()
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  },

  login: async (email, password) => {
    try {
      set({ loading: true, error: null })
      const user = await authService.login(email, password)
      set({ isAuthenticated: true, user, loading: false })
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  register: async (userData) => {
    try {
      set({ loading: true, error: null })
      await authService.register(userData)
      set({ loading: false })
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  logout: async () => {
    try {
      set({ loading: true, error: null })
      await authService.logout()
      set({ isAuthenticated: false, user: null, loading: false })
    } catch (error) {
      set({ error: error.message, loading: false })
      throw error
    }
  },

  checkAuthentication: () => {
    return authService.isAuthenticated()
  }
}))

export const useAuth = () => {
  const store = useAuthStore()
  return {
    isAuthenticated: store.isAuthenticated,
    user: store.user,
    loading: store.loading,
    error: store.error,
    login: store.login,
    register: store.register,
    logout: store.logout,
    initialize: store.initialize,
    checkAuthentication: store.checkAuthentication,
  }
} 