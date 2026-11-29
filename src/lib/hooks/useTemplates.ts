import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { templatesApi, TemplateListParams } from '@/lib/api/templates'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

export const useTemplateCategories = () =>
    useQuery({
        queryKey: ['template-categories'],
        queryFn: async () => {
            const { data } = await templatesApi.getCategories()
            return data.data
        },
    })

export const useTemplates = (params: TemplateListParams) =>
    useQuery({
        queryKey: ['templates', params],
        queryFn: async () => {
            const { data } = await templatesApi.list(params)
            return data
        },
        placeholderData: (prev) => prev,
    })

export const useTemplate = (id: string) =>
    useQuery({
        queryKey: ['templates', id],
        queryFn: async () => {
            const { data } = await templatesApi.getById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useCreateTemplate = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (formData: FormData) => templatesApi.create(formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['templates'] })
            toast.success('Template created successfully.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateTemplate = (id: string) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (formData: FormData) => templatesApi.update(id, formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['templates'] })
            toast.success('Template updated successfully.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteTemplate = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => templatesApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['templates'] })
            toast.success('Template deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useCreateCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: { name: string; slug?: string; description?: string }) =>
            templatesApi.createCategory(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['template-categories'] })
            toast.success('Category created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string
            data: { name?: string; slug?: string; description?: string }
        }) => templatesApi.updateCategory(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['template-categories'] })
            toast.success('Category updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => templatesApi.deleteCategory(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['template-categories'] })
            toast.success('Category deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}