import apiClient from './client'
import { ApiResponse, ApiListResponse, ListParams } from '@/types/api'

export interface Contact {
    id: string
    name: string
    email: string
    phone: string | null
    message: string
    status: 'new' | 'read' | 'replied' | 'archived'
    createdAt: string
    updatedAt: string
}

export interface ContactListParams extends ListParams {
    status?: string
    sort?: 'newest' | 'oldest'
}

export const contactsApi = {
    list: (params?: ContactListParams) =>
        apiClient.get<ApiListResponse<Contact>>('/admin/contacts', { params }),

    getById: (id: string) =>
        apiClient.get<ApiResponse<Contact>>(`/admin/contacts/${id}`),

    updateStatus: (
        id: string,
        status: 'new' | 'read' | 'replied' | 'archived'
    ) =>
        apiClient.put<ApiResponse<Contact>>(`/admin/contacts/${id}/status`, {
            status,
        }),

    delete: (id: string) =>
        apiClient.delete(`/admin/contacts/${id}`),

    exportCsv: () =>
        apiClient.get('/admin/contacts/export', { responseType: 'blob' }),
}