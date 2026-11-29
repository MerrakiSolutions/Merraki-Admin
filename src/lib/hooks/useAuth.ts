// lib/hooks/useAuth.ts
'use client'

import { useRouter } from 'next/navigation'  // removed useSearchParams
import { useAuthStore } from '@/lib/stores/auth.store'
import { authApi } from '@/lib/api/auth'
import { toast } from 'sonner'

let initializeCalled = false

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    setUser,
    setToken,
    setLoading,
    logout,
  } = useAuthStore()
  const router = useRouter()

  const initialize = async () => {
    if (initializeCalled) return
    initializeCalled = true
    try {
      setLoading(true)
      const refreshRes = await authApi.refresh()
      setToken(refreshRes.data.accessToken)
      const meRes = await authApi.getMe()
      setUser(meRes.data.data)
    } catch {
      logout()
    } finally {
      setLoading(false)
    }
  }

  // login removed from here — use useLogin() on the login page instead

  const logoutUser = async () => {
    try {
      await authApi.logout()
    } catch {}
    initializeCalled = false
    logout()
    router.push('/login')
    toast.success('Logged out successfully.')
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    initialize,
    logout: logoutUser,
  }
}

export const usePermission = () => {
  const { user } = useAuthStore()
  return {
    isSuperAdmin: user?.role === 'superadmin',
    isAdmin: user?.role === 'admin' || user?.role === 'superadmin',
    can: (action: 'manage_admins') => {
      if (action === 'manage_admins') return user?.role === 'superadmin'
      return false
    },
  }
}