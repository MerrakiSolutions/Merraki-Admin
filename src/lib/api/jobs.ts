import apiClient from './client'
import { ApiResponse } from '@/types/api'

export interface Job {
    id: string
    title: string
    slug: string
    team: string
    type: string
    location: string
    description: any | null // TipTap JSON
    requirements: string[]
    applyUrl: string | null // the job's OWN link (company fallback is resolved on the public API)
    isActive: boolean
    displayOrder: number
    createdAt: string
    updatedAt: string
}

export interface JobInput {
    title: string
    team: string
    type: string
    location: string
    description?: any
    requirements?: string[]
    applyUrl?: string | null
    isActive?: boolean
    displayOrder?: number
}

export const jobsApi = {
    list: () => apiClient.get<ApiResponse<Job[]>>('/admin/jobs'),

    getById: (id: string) => apiClient.get<ApiResponse<Job>>(`/admin/jobs/${id}`),

    create: (data: JobInput) => apiClient.post<ApiResponse<Job>>('/admin/jobs', data),

    update: (id: string, data: Partial<JobInput>) =>
        apiClient.put<ApiResponse<Job>>(`/admin/jobs/${id}`, data),

    delete: (id: string) => apiClient.delete(`/admin/jobs/${id}`),

    getApplyLink: () =>
        apiClient.get<ApiResponse<{ companyApplyUrl: string | null }>>('/admin/jobs/settings/apply-link'),

    setApplyLink: (companyApplyUrl: string | null) =>
        apiClient.put('/admin/jobs/settings/apply-link', { companyApplyUrl }),
}