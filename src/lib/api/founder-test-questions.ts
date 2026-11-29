import apiClient from './client'
import { ApiResponse } from '@/types/api'

export interface QuestionOption {
    value: string
    label: string
    score: number
}

export interface FounderTestQuestion {
    id: string
    questionKey: string
    section: string
    sectionLabel: string
    category: string
    question: string
    description: string | null
    type: 'single' | 'scale'
    options: QuestionOption[]
    displayOrder: number
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export type CreateFounderTestQuestionInput = {
    questionKey: string
    section: string
    sectionLabel: string
    category: string
    question: string
    description?: string
    type: 'single' | 'scale'
    options: QuestionOption[]
    displayOrder?: number
    isActive?: boolean
}

export type UpdateFounderTestQuestionInput = Partial<
    Omit<CreateFounderTestQuestionInput, 'questionKey'>
>

export const founderTestQuestionsApi = {
    list: () => apiClient.get<ApiResponse<FounderTestQuestion[]>>('/admin/founder-test/questions'),

    getById: (id: string) =>
        apiClient.get<ApiResponse<FounderTestQuestion>>(`/admin/founder-test/questions/${id}`),

    create: (data: CreateFounderTestQuestionInput) =>
        apiClient.post<ApiResponse<FounderTestQuestion>>('/admin/founder-test/questions', data),

    update: (id: string, data: UpdateFounderTestQuestionInput) =>
        apiClient.put<ApiResponse<FounderTestQuestion>>(`/admin/founder-test/questions/${id}`, data),

    delete: (id: string) => apiClient.delete(`/admin/founder-test/questions/${id}`),

    reorder: (items: { id: string; displayOrder: number }[]) =>
        apiClient.put('/admin/founder-test/questions/reorder', { items }),
}