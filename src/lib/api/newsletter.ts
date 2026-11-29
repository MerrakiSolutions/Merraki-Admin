import apiClient from './client'
import { ApiResponse, ApiListResponse, ListParams } from '@/types/api'

export interface NewsletterCategory {
    id: string
    name: string
    slug: string
    createdAt: string
    updatedAt: string
}

export interface NewsletterSubscriber {
    id: string
    email: string
    name: string | null
    categoryIds: string[]
    confirmed: boolean
    createdAt: string
    updatedAt: string
}

export interface NewsletterCampaign {
    id: string
    title: string
    subject: string
    content: any
    categoryId: string | null
    status: 'draft' | 'sending' | 'sent'
    sentAt: string | null
    recipientCount: string
    createdAt: string
    updatedAt: string
}

export interface SubscriberListParams extends ListParams {
    confirmed?: string
    categoryId?: string
}

export interface CampaignListParams extends ListParams {
    status?: string
}

export const newsletterApi = {
    // ── Categories ──────────────────────────────────
    getCategories: () =>
        apiClient.get<ApiResponse<NewsletterCategory[]>>(
            '/admin/newsletter/categories'
        ),

    createCategory: (data: { name: string; slug?: string }) =>
        apiClient.post<ApiResponse<NewsletterCategory>>(
            '/admin/newsletter/categories',
            data
        ),

    updateCategory: (id: string, data: { name?: string; slug?: string }) =>
        apiClient.put<ApiResponse<NewsletterCategory>>(
            `/admin/newsletter/categories/${id}`,
            data
        ),

    deleteCategory: (id: string) =>
        apiClient.delete(`/admin/newsletter/categories/${id}`),

    // ── Subscribers ──────────────────────────────────
    getSubscribers: (params?: SubscriberListParams) =>
        apiClient.get<ApiListResponse<NewsletterSubscriber>>(
            '/admin/newsletter/subscribers',
            { params }
        ),

    deleteSubscriber: (id: string) =>
        apiClient.delete(`/admin/newsletter/subscribers/${id}`),

    exportSubscribers: () =>
        apiClient.get('/admin/newsletter/subscribers/export', {
            responseType: 'blob',
        }),

    // ── Campaigns ────────────────────────────────────
    getCampaigns: (params?: CampaignListParams) =>
        apiClient.get<ApiListResponse<NewsletterCampaign>>(
            '/admin/newsletter/campaigns',
            { params }
        ),

    getCampaignById: (id: string) =>
        apiClient.get<ApiResponse<NewsletterCampaign>>(
            `/admin/newsletter/campaigns/${id}`
        ),

    createCampaign: (data: {
        title: string
        subject: string
        content: any
        categoryId?: string | null
    }) =>
        apiClient.post<ApiResponse<NewsletterCampaign>>(
            '/admin/newsletter/campaigns',
            data
        ),

    updateCampaign: (
        id: string,
        data: {
            title?: string
            subject?: string
            content?: any
            categoryId?: string | null
        }
    ) =>
        apiClient.put<ApiResponse<NewsletterCampaign>>(
            `/admin/newsletter/campaigns/${id}`,
            data
        ),

    deleteCampaign: (id: string) =>
        apiClient.delete(`/admin/newsletter/campaigns/${id}`),

    sendCampaign: (id: string) =>
        apiClient.post<ApiResponse<{ message: string; recipientCount: number }>>(
            `/admin/newsletter/campaigns/${id}/send`
        ),
}