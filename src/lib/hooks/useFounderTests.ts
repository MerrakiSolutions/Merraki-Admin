import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { founderTestsApi, FounderTestListParams } from '@/lib/api/founder-tests'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

export const useFounderTests = (params: FounderTestListParams) =>
    useQuery({
        queryKey: ['founder-tests', params],
        queryFn: async () => {
            const { data } = await founderTestsApi.list(params)
            return data
        },
        placeholderData: (prev) => prev,
    })

export const useFounderTest = (id: string) =>
    useQuery({
        queryKey: ['founder-tests', id],
        queryFn: async () => {
            const { data } = await founderTestsApi.getById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useFounderTestStats = () =>
    useQuery({
        queryKey: ['founder-test-stats'],
        queryFn: async () => {
            const { data } = await founderTestsApi.getStats()
            return data.data
        },
    })

export const useDeleteFounderTest = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => founderTestsApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['founder-tests'] })
            qc.invalidateQueries({ queryKey: ['founder-test-stats'] })
            toast.success('Result deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useExportFounderTests = () =>
    useMutation({
        mutationFn: async () => {
            const response = await founderTestsApi.exportCsv()
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `founder-test-results-${Date.now()}.csv`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        },
        onSuccess: () => toast.success('Results exported.'),
        onError: (err) => toast.error(getApiError(err)),
    })