import apiClient from './client'
import { AdminUser } from '@/types/auth'
import { ApiResponse, ApiListResponse, ListParams } from '@/types/api'

// Backend login response shape — no nested data wrapper
export interface LoginApiResponse {
    success: boolean
    accessToken: string
    user: AdminUser
}

// Backend refresh response shape
export interface RefreshApiResponse {
    success: boolean
    accessToken: string
}

export const authApi = {
    login: (data: { email: string; password: string }) =>
        apiClient.post<LoginApiResponse>('/admin/auth/login', data),

    logout: () =>
        apiClient.post('/admin/auth/logout'),

    refresh: () =>
        apiClient.post<RefreshApiResponse>('/admin/auth/refresh'),

    getMe: () =>
        apiClient.get<ApiResponse<AdminUser>>('/admin/auth/me'),

    updateMe: (data: { name: string }) =>
        apiClient.put<ApiResponse<AdminUser>>('/admin/auth/me', data),

    updateAvatar: (file: File) => {
        const form = new FormData()
        form.append('file', file)
        return apiClient.put<ApiResponse<AdminUser>>('/admin/auth/me/avatar', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        })
    },

    updatePassword: (data: { currentPassword: string; newPassword: string }) =>
        apiClient.put('/admin/auth/me/password', data),

    forgotPassword: (email: string) =>
        apiClient.post('/admin/auth/forgot-password', { email }),

    resetPassword: (data: { token: string; password: string }) =>
        apiClient.post('/admin/auth/reset-password', data),

    acceptInvite: (data: { token: string; password: string }) =>
        apiClient.post('/admin/auth/accept-invite', data),

    inviteAdmin: (data: { name: string; email: string }) =>
        apiClient.post('/admin/auth/invite', data),

    getAdmins: (params?: ListParams) =>
        apiClient.get<ApiListResponse<AdminUser>>('/admin/auth/admins', { params }),

    getAdminById: (id: string) =>
        apiClient.get<ApiResponse<AdminUser>>(`/admin/auth/admins/${id}`),

    updateAdmin: (id: string, data: { name?: string; isActive?: boolean }) =>
        apiClient.put<ApiResponse<AdminUser>>(`/admin/auth/admins/${id}`, data),

    deleteAdmin: (id: string) =>
        apiClient.delete(`/admin/auth/admins/${id}`),

    getAdminActivity: (id: string, params?: ListParams) =>
        apiClient.get(`/admin/auth/admins/${id}/activity`, { params }),
}