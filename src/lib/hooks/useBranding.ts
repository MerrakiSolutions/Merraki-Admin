import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { brandingApi } from '@/lib/api/branding'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

// ── Logos ─────────────────────────────────────────────────────────

export const useBrandingLogos = () =>
    useQuery({
        queryKey: ['branding-logos'],
        queryFn: async () => {
            const { data } = await brandingApi.getLogos()
            return data.data
        },
    })

export const useCreateLogo = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (formData: FormData) => brandingApi.createLogo(formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-logos'] })
            toast.success('Logo uploaded successfully.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateLogo = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
            brandingApi.updateLogo(id, formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-logos'] })
            toast.success('Logo updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteLogo = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => brandingApi.deleteLogo(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-logos'] })
            toast.success('Logo deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

// ── Headings ──────────────────────────────────────────────────────

export const useBrandingHeadings = (page?: string) =>
    useQuery({
        queryKey: ['branding-headings', page],
        queryFn: async () => {
            const { data } = await brandingApi.getHeadings(page)
            return data.data
        },
    })

export const useCreateHeading = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: {
            page: string
            heading: string
            subheading?: string
            isActive?: boolean
        }) => brandingApi.createHeading(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-headings'] })
            toast.success('Heading created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateHeading = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string
            data: {
                page?: string
                heading?: string
                subheading?: string
                isActive?: boolean
            }
        }) => brandingApi.updateHeading(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-headings'] })
            toast.success('Heading updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteHeading = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => brandingApi.deleteHeading(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-headings'] })
            toast.success('Heading deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

// ── Social Links ──────────────────────────────────────────────────

export const useSocialLinks = () =>
    useQuery({
        queryKey: ['branding-social-links'],
        queryFn: async () => {
            const { data } = await brandingApi.getSocialLinks()
            return data.data
        },
    })

export const useCreateSocialLink = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: {
            platform: string
            url: string
            displayOrder?: number
            isActive?: boolean
        }) => brandingApi.createSocialLink(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-social-links'] })
            toast.success('Social link added.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateSocialLink = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string
            data: {
                platform?: string
                url?: string
                displayOrder?: number
                isActive?: boolean
            }
        }) => brandingApi.updateSocialLink(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-social-links'] })
            toast.success('Social link updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteSocialLink = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => brandingApi.deleteSocialLink(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-social-links'] })
            toast.success('Social link deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useReorderSocialLinks = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (items: { id: string; displayOrder: number }[]) =>
            brandingApi.reorderSocialLinks(items),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['branding-social-links'] })
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}