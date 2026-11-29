import apiClient from './client'
import { ApiResponse, ApiListResponse, ListParams } from '@/types/api'

export interface OrderItem {
    templateId: string
    title: string
    priceUsd: string
    r2Key: string
}

export interface BillingAddress {
    line1: string
    line2?: string
    city: string
    state: string
    country: string
    zip: string
    company?: string
}

export interface Order {
    id: string
    guestName: string
    guestEmail: string
    billingAddress: BillingAddress
    items: OrderItem[]
    subtotalUsd: string
    totalUsd: string
    currencyCharged: 'USD' | 'INR'
    exchangeRate: string | null
    amountCharged: string
    razorpayOrderId: string | null
    razorpayPaymentId: string | null
    status: 'pending' | 'paid' | 'failed' | 'refunded'
    downloadToken: string
    invoiceR2Key: string | null
    ipAddress: string | null
    createdAt: string
    updatedAt: string
}

export interface OrderListParams extends ListParams {
    status?: string
    sort?: 'newest' | 'oldest' | 'amount_high' | 'amount_low'
}

export const ordersApi = {
    list: (params?: OrderListParams) =>
        apiClient.get<ApiListResponse<Order>>('/admin/orders', { params }),

    getById: (id: string) =>
        apiClient.get<ApiResponse<Order>>(`/admin/orders/${id}`),

    delete: (id: string) =>
        apiClient.delete(`/admin/orders/${id}`),

    exportCsv: () =>
        apiClient.get('/admin/orders/export', { responseType: 'blob' }),
}