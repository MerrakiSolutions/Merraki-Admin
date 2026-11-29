export interface AdminUser {
    id: string
    name: string
    email: string
    role: 'admin' | 'superadmin'
    avatarUrl: string | null
    lastLoginAt: string | null
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface LoginPayload {
    email: string
    password: string
}

export interface LoginResponse {
    accessToken: string
    user: AdminUser
}

export interface ActivityLog {
    id: string
    userId: string
    adminName: string
    adminEmail: string
    action: 'login' | 'logout' | 'password_change' | 'profile_update' | 'avatar_update'
    ipAddress: string | null
    createdAt: string
}