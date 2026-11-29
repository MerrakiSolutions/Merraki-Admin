import apiClient from './client'

export interface OverviewStats {
    orders: { total: number; paid: number; thisMonth: number }
    revenue: { totalUsd: string; thisMonthUsd: string }
    templates: { total: number; published: number }
    blog: { total: number; published: number }
    newsletter: { total: number; confirmed: number }
    contacts: { total: number; new: number }
    leads: { total: number; thisMonth: number }
    admins: { total: number }
}

export interface RevenueDataPoint {
    date: string
    revenue: string
    orderCount: number
}

export interface TopTemplate {
    templateId: string
    title: string
    priceUsd: string
    orderCount: number
    totalRevenue: string
}

export interface RecentOrder {
    id: string
    guestName: string
    guestEmail: string
    totalUsd: string
    currencyCharged: 'USD' | 'INR'
    amountCharged: string
    status: string
    createdAt: string
}

export interface RecentContact {
    id: string
    name: string
    email: string
    message: string
    status: string
    createdAt: string
}

export interface RecentLead {
    id: string
    leadName: string
    leadEmail: string
    leadCompany: string | null
    resultType: string
    score: number
    createdAt: string
}

export interface LeadBreakdownItem {
    resultType: string
    count: number
    percentage: number
}

export interface NewsletterGrowthPoint {
    date: string
    signups: number
}

export interface ActivityItem {
    id: string
    userId: string
    adminName: string
    adminEmail: string
    action: string
    ipAddress: string | null
    createdAt: string
}

export interface FullDashboard {
    overview: OverviewStats
    revenueChart: RevenueDataPoint[]
    topTemplates: TopTemplate[]
    recentOrders: RecentOrder[]
    recentContacts: RecentContact[]
    recentLeads: RecentLead[]
    leadBreakdown: LeadBreakdownItem[]
    newsletterGrowth: NewsletterGrowthPoint[]
    recentActivity: ActivityItem[]
}

export const dashboardApi = {
    getFull: () =>
        apiClient.get<{ success: boolean; data: FullDashboard }>('/admin/dashboard'),

    getOverview: () =>
        apiClient.get<{ success: boolean; data: OverviewStats }>('/admin/dashboard/overview'),

    getRevenueChart: (days = 30) =>
        apiClient.get<{ success: boolean; data: RevenueDataPoint[] }>(
            `/admin/dashboard/revenue?days=${days}`
        ),

    getTopTemplates: (limit = 5) =>
        apiClient.get<{ success: boolean; data: TopTemplate[] }>(
            `/admin/dashboard/top-templates?limit=${limit}`
        ),

    getRecentOrders: (limit = 10) =>
        apiClient.get<{ success: boolean; data: RecentOrder[] }>(
            `/admin/dashboard/recent-orders?limit=${limit}`
        ),

    getRecentContacts: (limit = 5) =>
        apiClient.get<{ success: boolean; data: RecentContact[] }>(
            `/admin/dashboard/recent-contacts?limit=${limit}`
        ),

    getRecentLeads: (limit = 5) =>
        apiClient.get<{ success: boolean; data: RecentLead[] }>(
            `/admin/dashboard/recent-leads?limit=${limit}`
        ),

    getLeadBreakdown: () =>
        apiClient.get<{ success: boolean; data: LeadBreakdownItem[] }>(
            '/admin/dashboard/lead-breakdown'
        ),

    getNewsletterGrowth: (days = 30) =>
        apiClient.get<{ success: boolean; data: NewsletterGrowthPoint[] }>(
            `/admin/dashboard/newsletter-growth?days=${days}`
        ),

    getActivity: (limit = 10) =>
        apiClient.get<{ success: boolean; data: ActivityItem[] }>(
            `/admin/dashboard/activity?limit=${limit}`
        ),
}