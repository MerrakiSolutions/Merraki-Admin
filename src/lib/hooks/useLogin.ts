// lib/hooks/useLogin.ts
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useAuthStore } from '@/lib/stores/auth.store'
import { authApi } from '@/lib/api/auth'
import { toast } from 'sonner'

export const useLogin = () => {
    const { setUser, setToken } = useAuthStore()
    const router = useRouter()
    const searchParams = useSearchParams()

    const login = async (email: string, password: string) => {
        const response = await authApi.login({ email, password })
        const { accessToken, user } = response.data

        setToken(accessToken)
        setUser(user)

        const from = searchParams?.get('from') || '/dashboard'
        router.push(from)
        toast.success(`Welcome back, ${user.name}!`)
    }

    return { login }
}