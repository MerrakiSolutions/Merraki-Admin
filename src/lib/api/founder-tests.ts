import apiClient from './client'
import { ApiResponse, ApiListResponse, ListParams } from '@/types/api'

export interface FounderTestResult {
  id: string
  leadName: string
  leadEmail: string
  leadCompany: string | null
  answers: Record<string, string>
  resultType: string | null
  score: number | null
  ipAddress: string | null
  createdAt: string
}

export interface FounderTestStats {
  totalSubmissions: number
  breakdown: { resultType: string | null; count: number; percentage: number }[]
}

export interface FounderTestListParams extends ListParams {
  resultType?: string
  sort?: 'newest' | 'oldest'
}

export const founderTestsApi = {
  list: (params?: FounderTestListParams) =>
    apiClient.get<ApiListResponse<FounderTestResult>>('/admin/founder-test', { params }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<FounderTestResult>>(`/admin/founder-test/${id}`),

  getStats: () => apiClient.get<ApiResponse<FounderTestStats>>('/admin/founder-test/stats'),

  delete: (id: string) => apiClient.delete(`/admin/founder-test/${id}`),

  exportCsv: () => apiClient.get('/admin/founder-test/export', { responseType: 'blob' }),
}