import apiClient from './client'
import { ApiResponse, ApiListResponse, ListParams } from '@/types/api'

export interface TemplateCategory {
    id: string
    name: string
    slug: string
    description: string | null
    createdAt: string
    updatedAt: string
}

export interface PreviewImage {
    url: string
    alt: string
}

export interface Template {
    id: string
    title: string
    slug: string
    description: string | null
    longDescription: any | null
    priceUsd: string
    r2Key: string
    previewImages: PreviewImage[]
    categoryId: string | null
    tags: string[]
    featured: boolean
    status: 'draft' | 'published' | 'archived'
    createdAt: string
    updatedAt: string
}

export interface TemplateListParams extends ListParams {
    category?: string
    tag?: string
    featured?: string
    minPrice?: number
    maxPrice?: number
    status?: string
    sort?: 'newest' | 'oldest' | 'price_asc' | 'price_desc'
}

export const templatesApi = {
    // ── Categories ──────────────────────────────────
    getCategories: () =>
        apiClient.get<ApiResponse<TemplateCategory[]>>(
            '/admin/templates/categories'
        ),

    createCategory: (data: { name: string; slug?: string; description?: string }) =>
        apiClient.post<ApiResponse<TemplateCategory>>(
            '/admin/templates/categories',
            data
        ),

    updateCategory: (
        id: string,
        data: { name?: string; slug?: string; description?: string }
    ) =>
        apiClient.put<ApiResponse<TemplateCategory>>(
            `/admin/templates/categories/${id}`,
            data
        ),

    deleteCategory: (id: string) =>
        apiClient.delete(`/admin/templates/categories/${id}`),

    // ── Templates ────────────────────────────────────
    list: (params?: TemplateListParams) =>
        apiClient.get<ApiListResponse<Template>>('/admin/templates', { params }),

    getById: (id: string) =>
        apiClient.get<ApiResponse<Template>>(`/admin/templates/${id}`),

    create: (formData: FormData) =>
        apiClient.post<ApiResponse<Template>>('/admin/templates', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    update: (id: string, formData: FormData) =>
        apiClient.put<ApiResponse<Template>>(`/admin/templates/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    delete: (id: string) =>
        apiClient.delete(`/admin/templates/${id}`),

    uploadImage: (file: File) => {
        const form = new FormData()
        form.append('file', file)
        return apiClient.post<ApiResponse<{ url: string }>>(
            '/admin/templates/upload-image',
            form,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        )
    },
}