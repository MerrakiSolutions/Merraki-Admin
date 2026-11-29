import apiClient from './client'
import { ApiResponse } from '@/types/api'

export interface BrandingLogo {
    id: string
    url: string
    altText: string | null
    type: 'primary' | 'secondary' | 'favicon'
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface BrandingHeading {
    id: string
    page: string
    heading: string
    subheading: string | null
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface BrandingSocialLink {
    id: string
    platform: string
    url: string
    displayOrder: number
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface PublicBranding {
    logos: BrandingLogo[]
    headings: BrandingHeading[]
    socialLinks: BrandingSocialLink[]
}

export const brandingApi = {
    // ── Public ───────────────────────────────────────
    getPublic: (page?: string) =>
        apiClient.get<ApiResponse<PublicBranding>>('/branding', {
            params: page ? { page } : undefined,
        }),

    // ── Logos ────────────────────────────────────────
    getLogos: () =>
        apiClient.get<ApiResponse<BrandingLogo[]>>('/admin/branding/logos'),

    getLogo: (id: string) =>
        apiClient.get<ApiResponse<BrandingLogo>>(`/admin/branding/logos/${id}`),

    createLogo: (formData: FormData) =>
        apiClient.post<ApiResponse<BrandingLogo>>(
            '/admin/branding/logos',
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        ),

    updateLogo: (id: string, formData: FormData) =>
        apiClient.put<ApiResponse<BrandingLogo>>(
            `/admin/branding/logos/${id}`,
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        ),

    deleteLogo: (id: string) =>
        apiClient.delete(`/admin/branding/logos/${id}`),

    // ── Headings ─────────────────────────────────────
    getHeadings: (page?: string) =>
        apiClient.get<ApiResponse<BrandingHeading[]>>(
            '/admin/branding/headings',
            { params: page ? { page } : undefined }
        ),

    createHeading: (data: {
        page: string
        heading: string
        subheading?: string
        isActive?: boolean
    }) =>
        apiClient.post<ApiResponse<BrandingHeading>>(
            '/admin/branding/headings',
            data
        ),

    updateHeading: (
        id: string,
        data: {
            page?: string
            heading?: string
            subheading?: string
            isActive?: boolean
        }
    ) =>
        apiClient.put<ApiResponse<BrandingHeading>>(
            `/admin/branding/headings/${id}`,
            data
        ),

    deleteHeading: (id: string) =>
        apiClient.delete(`/admin/branding/headings/${id}`),

    // ── Social Links ──────────────────────────────────
    getSocialLinks: () =>
        apiClient.get<ApiResponse<BrandingSocialLink[]>>(
            '/admin/branding/social-links'
        ),

    createSocialLink: (data: {
        platform: string
        url: string
        displayOrder?: number
        isActive?: boolean
    }) =>
        apiClient.post<ApiResponse<BrandingSocialLink>>(
            '/admin/branding/social-links',
            data
        ),

    updateSocialLink: (
        id: string,
        data: {
            platform?: string
            url?: string
            displayOrder?: number
            isActive?: boolean
        }
    ) =>
        apiClient.put<ApiResponse<BrandingSocialLink>>(
            `/admin/branding/social-links/${id}`,
            data
        ),

    deleteSocialLink: (id: string) =>
        apiClient.delete(`/admin/branding/social-links/${id}`),

    reorderSocialLinks: (items: { id: string; displayOrder: number }[]) =>
        apiClient.put('/admin/branding/social-links/reorder', { items }),
}