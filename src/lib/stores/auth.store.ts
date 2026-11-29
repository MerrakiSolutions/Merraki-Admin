import { create } from 'zustand'
import { AdminUser } from '@/types/auth'
import { setAccessToken } from '@/lib/api/client'

interface AuthState {
    user: AdminUser | null
    isAuthenticated: boolean
    isLoading: boolean
    setUser: (user: AdminUser | null) => void
    setToken: (token: string | null) => void
    setLoading: (loading: boolean) => void
    logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,

    setUser: (user) =>
        set({ user, isAuthenticated: !!user }),

    setToken: (token) => {
        setAccessToken(token)
        set({ isAuthenticated: !!token })
    },

    setLoading: (isLoading) => set({ isLoading }),

    logout: () => {
        setAccessToken(null)
        set({ user: null, isAuthenticated: false })
    },
}))