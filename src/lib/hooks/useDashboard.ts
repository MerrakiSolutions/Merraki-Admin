import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '@/lib/api/dashboard'

export const useDashboard = () =>
    useQuery({
        queryKey: ['dashboard'],
        queryFn: async () => {
            const { data } = await dashboardApi.getFull()
            return data.data
        },
        staleTime: 2 * 60 * 1000,   // 2 min
        refetchInterval: 5 * 60 * 1000, // auto-refresh every 5 min
    })

export const useRevenueChart = (days: number) =>
    useQuery({
        queryKey: ['dashboard', 'revenue', days],
        queryFn: async () => {
            const { data } = await dashboardApi.getRevenueChart(days)
            return data.data
        },
        staleTime: 2 * 60 * 1000,
    })

export const useNewsletterGrowth = (days: number) =>
    useQuery({
        queryKey: ['dashboard', 'newsletter-growth', days],
        queryFn: async () => {
            const { data } = await dashboardApi.getNewsletterGrowth(days)
            return data.data
        },
        staleTime: 2 * 60 * 1000,
    })