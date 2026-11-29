import apiClient from './client'
import { ApiResponse, ApiListResponse, ListParams } from '@/types/api'

export interface BlogCategory {
    id: string
    name: string
    slug: string
    createdAt: string
    updatedAt: string
}

export interface BlogAuthor {
    id: string
    userId: string | null
    name: string
    bio: string | null
    avatarUrl: string | null
    createdAt: string
    updatedAt: string
}

export interface BlogPost {
    id: string
    title: string
    slug: string
    excerpt: string | null
    coverImageUrl: string | null
    content: any
    authorId: string | null
    categoryId: string | null
    tags: string[]
    status: 'draft' | 'published' | 'archived'
    seoTitle: string | null
    seoDescription: string | null
    publishedAt: string | null
    createdAt: string
    updatedAt: string
}

export interface BlogListParams extends ListParams {
    category?: string
    author?: string
    tag?: string
    status?: string
    sort?: 'newest' | 'oldest'
}

export const blogApi = {
    // ── Categories ──────────────────────────────────
    getCategories: () =>
        apiClient.get<ApiResponse<BlogCategory[]>>('/admin/blog/categories'),

    createCategory: (data: { name: string; slug?: string }) =>
        apiClient.post<ApiResponse<BlogCategory>>('/admin/blog/categories', data),

    updateCategory: (id: string, data: { name?: string; slug?: string }) =>
        apiClient.put<ApiResponse<BlogCategory>>(`/admin/blog/categories/${id}`, data),

    deleteCategory: (id: string) =>
        apiClient.delete(`/admin/blog/categories/${id}`),

    // ── Authors ──────────────────────────────────────
    getAuthors: () =>
        apiClient.get<ApiResponse<BlogAuthor[]>>('/admin/blog/authors'),

    getAuthorById: (id: string) =>
        apiClient.get<ApiResponse<BlogAuthor>>(`/admin/blog/authors/${id}`),

    createAuthor: (formData: FormData) =>
        apiClient.post<ApiResponse<BlogAuthor>>('/admin/blog/authors', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    updateAuthor: (id: string, formData: FormData) =>
        apiClient.put<ApiResponse<BlogAuthor>>(`/admin/blog/authors/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    deleteAuthor: (id: string) =>
        apiClient.delete(`/admin/blog/authors/${id}`),

    // ── Posts ────────────────────────────────────────
    list: (params?: BlogListParams) =>
        apiClient.get<ApiListResponse<BlogPost>>('/admin/blog/posts', { params }),

    getById: (id: string) =>
        apiClient.get<ApiResponse<BlogPost>>(`/admin/blog/posts/${id}`),

    create: (formData: FormData) =>
        apiClient.post<ApiResponse<BlogPost>>('/admin/blog/posts', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    update: (id: string, formData: FormData) =>
        apiClient.put<ApiResponse<BlogPost>>(`/admin/blog/posts/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    publish: (id: string) =>
        apiClient.post<ApiResponse<BlogPost>>(`/admin/blog/posts/${id}/publish`),

    delete: (id: string) =>
        apiClient.delete(`/admin/blog/posts/${id}`),

    uploadImage: (file: File) => {
        const form = new FormData()
        form.append('file', file)
        return apiClient.post<ApiResponse<{ url: string }>>(
            '/admin/blog/upload-image',
            form,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        )
    },
}