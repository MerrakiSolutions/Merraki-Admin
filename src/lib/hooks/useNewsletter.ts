import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
    newsletterApi,
    SubscriberListParams,
    CampaignListParams,
} from '@/lib/api/newsletter'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

// ── Categories ────────────────────────────────────────────────────

export const useNewsletterCategories = () =>
    useQuery({
        queryKey: ['newsletter-categories'],
        queryFn: async () => {
            const { data } = await newsletterApi.getCategories()
            return data.data
        },
    })

export const useCreateNewsletterCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: { name: string; slug?: string }) =>
            newsletterApi.createCategory(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['newsletter-categories'] })
            toast.success('Category created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateNewsletterCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string
            data: { name?: string; slug?: string }
        }) => newsletterApi.updateCategory(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['newsletter-categories'] })
            toast.success('Category updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteNewsletterCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => newsletterApi.deleteCategory(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['newsletter-categories'] })
            toast.success('Category deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

// ── Subscribers ───────────────────────────────────────────────────

export const useSubscribers = (params: SubscriberListParams) =>
    useQuery({
        queryKey: ['newsletter-subscribers', params],
        queryFn: async () => {
            const { data } = await newsletterApi.getSubscribers(params)
            return data
        },
        placeholderData: (prev) => prev,
    })

export const useDeleteSubscriber = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => newsletterApi.deleteSubscriber(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['newsletter-subscribers'] })
            toast.success('Subscriber removed.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useExportSubscribers = () =>
    useMutation({
        mutationFn: async () => {
            const response = await newsletterApi.exportSubscribers()
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `subscribers-${Date.now()}.csv`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        },
        onSuccess: () => toast.success('Subscribers exported.'),
        onError: (err) => toast.error(getApiError(err)),
    })

// ── Campaigns ─────────────────────────────────────────────────────

export const useCampaigns = (params: CampaignListParams) =>
    useQuery({
        queryKey: ['newsletter-campaigns', params],
        queryFn: async () => {
            const { data } = await newsletterApi.getCampaigns(params)
            return data
        },
        placeholderData: (prev) => prev,
    })

export const useCampaign = (id: string) =>
    useQuery({
        queryKey: ['newsletter-campaigns', id],
        queryFn: async () => {
            const { data } = await newsletterApi.getCampaignById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useCreateCampaign = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: {
            title: string
            subject: string
            content: any
            categoryId?: string | null
        }) => newsletterApi.createCampaign(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['newsletter-campaigns'] })
            toast.success('Campaign created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateCampaign = (id: string) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: {
            title?: string
            subject?: string
            content?: any
            categoryId?: string | null
        }) => newsletterApi.updateCampaign(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['newsletter-campaigns'] })
            toast.success('Campaign updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteCampaign = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => newsletterApi.deleteCampaign(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['newsletter-campaigns'] })
            toast.success('Campaign deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useSendCampaign = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => newsletterApi.sendCampaign(id),
        onSuccess: (res) => {
            qc.invalidateQueries({ queryKey: ['newsletter-campaigns'] })
            const count = res.data.data?.recipientCount ?? 0
            toast.success(`Campaign sent to ${count} subscriber${count !== 1 ? 's' : ''}.`)
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}