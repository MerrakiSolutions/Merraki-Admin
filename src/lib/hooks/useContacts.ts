import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { contactsApi, ContactListParams } from '@/lib/api/contacts'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

export const useContacts = (params: ContactListParams) =>
    useQuery({
        queryKey: ['contacts', params],
        queryFn: async () => {
            const { data } = await contactsApi.list(params)
            return data
        },
        placeholderData: (prev) => prev,
    })

export const useContact = (id: string) =>
    useQuery({
        queryKey: ['contacts', id],
        queryFn: async () => {
            const { data } = await contactsApi.getById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useUpdateContactStatus = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({
            id,
            status,
        }: {
            id: string
            status: 'new' | 'read' | 'replied' | 'archived'
        }) => contactsApi.updateStatus(id, status),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['contacts'] })
            toast.success('Status updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteContact = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => contactsApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['contacts'] })
            toast.success('Contact deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useExportContacts = () =>
    useMutation({
        mutationFn: async () => {
            const response = await contactsApi.exportCsv()
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `contacts-${Date.now()}.csv`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        },
        onSuccess: () => toast.success('Contacts exported.'),
        onError: (err) => toast.error(getApiError(err)),
    })