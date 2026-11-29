import apiClient from './client'
import { ApiResponse } from '@/types/api'

export interface FounderTestArchetype {
    id: string
    archetypeKey: string
    title: string
    badge: string | null
    color: string | null
    description: string
    message: string
    traits: string[]
    strengths: string[]
    growthSuggestions: string[]
    riskAreas: string[]
    minScore: number
    maxScore: number
    displayOrder: number
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export type CreateFounderTestArchetypeInput = {
    archetypeKey: string
    title: string
    badge?: string
    color?: string
    description: string
    message: string
    traits?: string[]
    strengths?: string[]
    growthSuggestions?: string[]
    riskAreas?: string[]
    minScore: number
    maxScore: number
    displayOrder?: number
    isActive?: boolean
}

export type UpdateFounderTestArchetypeInput = Partial<
    Omit<CreateFounderTestArchetypeInput, 'archetypeKey'>
>

export const founderTestArchetypesApi = {
    list: () => apiClient.get<ApiResponse<FounderTestArchetype[]>>('/admin/founder-test/archetypes'),

    getById: (id: string) =>
        apiClient.get<ApiResponse<FounderTestArchetype>>(`/admin/founder-test/archetypes/${id}`),

    create: (data: CreateFounderTestArchetypeInput) =>
        apiClient.post<ApiResponse<FounderTestArchetype>>('/admin/founder-test/archetypes', data),

    update: (id: string, data: UpdateFounderTestArchetypeInput) =>
        apiClient.put<ApiResponse<FounderTestArchetype>>(`/admin/founder-test/archetypes/${id}`, data),

    delete: (id: string) => apiClient.delete(`/admin/founder-test/archetypes/${id}`),
}