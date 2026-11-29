import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi, OrderListParams } from '@/lib/api/orders'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

export const useOrders = (params: OrderListParams) =>
    useQuery({
        queryKey: ['orders', params],
        queryFn: async () => {
            const { data } = await ordersApi.list(params)
            return data
        },
        placeholderData: (prev) => prev,
    })

export const useOrder = (id: string) =>
    useQuery({
        queryKey: ['orders', id],
        queryFn: async () => {
            const { data } = await ordersApi.getById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useDeleteOrder = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => ordersApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['orders'] })
            toast.success('Order deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useExportOrders = () =>
    useMutation({
        mutationFn: async () => {
            const response = await ordersApi.exportCsv()
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `orders-${Date.now()}.csv`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        },
        onSuccess: () => toast.success('Orders exported.'),
        onError: (err) => toast.error(getApiError(err)),
    })