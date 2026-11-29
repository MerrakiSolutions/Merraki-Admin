import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
    founderTestQuestionsApi,
    type CreateFounderTestQuestionInput,
    type UpdateFounderTestQuestionInput,
} from '@/lib/api/founder-test-questions'
import {
    founderTestArchetypesApi,
    type CreateFounderTestArchetypeInput,
    type UpdateFounderTestArchetypeInput,
} from '@/lib/api/founder-test-archetypes'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

// ── Questions ──────────────────────────────────────────────────────

export const useFounderTestQuestions = () =>
    useQuery({
        queryKey: ['founder-test-questions'],
        queryFn: async () => {
            const { data } = await founderTestQuestionsApi.list()
            return data.data
        },
    })

export const useFounderTestQuestion = (id: string) =>
    useQuery({
        queryKey: ['founder-test-questions', id],
        queryFn: async () => {
            const { data } = await founderTestQuestionsApi.getById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useCreateFounderTestQuestion = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: CreateFounderTestQuestionInput) => founderTestQuestionsApi.create(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['founder-test-questions'] })
            toast.success('Question created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateFounderTestQuestion = (id: string) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: UpdateFounderTestQuestionInput) => founderTestQuestionsApi.update(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['founder-test-questions'] })
            toast.success('Question updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

// Used by the list page's on/off switch (id is supplied per call)
export const useToggleFounderTestQuestion = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
            founderTestQuestionsApi.update(id, { isActive }),
        onSuccess: (_res, vars) => {
            qc.invalidateQueries({ queryKey: ['founder-test-questions'] })
            toast.success(vars.isActive ? 'Question activated.' : 'Question deactivated.')
        },
        onError: (err) => {
            qc.invalidateQueries({ queryKey: ['founder-test-questions'] })
            toast.error(getApiError(err))
        },
    })
}

export const useDeleteFounderTestQuestion = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => founderTestQuestionsApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['founder-test-questions'] })
            toast.success('Question deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useReorderFounderTestQuestions = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (items: { id: string; displayOrder: number }[]) =>
            founderTestQuestionsApi.reorder(items),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['founder-test-questions'] }),
        onError: (err) => toast.error(getApiError(err)),
    })
}

// ── Archetypes ─────────────────────────────────────────────────────

export const useFounderTestArchetypes = () =>
    useQuery({
        queryKey: ['founder-test-archetypes'],
        queryFn: async () => {
            const { data } = await founderTestArchetypesApi.list()
            return data.data
        },
    })

export const useFounderTestArchetype = (id: string) =>
    useQuery({
        queryKey: ['founder-test-archetypes', id],
        queryFn: async () => {
            const { data } = await founderTestArchetypesApi.getById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useCreateFounderTestArchetype = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: CreateFounderTestArchetypeInput) => founderTestArchetypesApi.create(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['founder-test-archetypes'] })
            toast.success('Archetype created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateFounderTestArchetype = (id: string) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: UpdateFounderTestArchetypeInput) => founderTestArchetypesApi.update(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['founder-test-archetypes'] })
            toast.success('Archetype updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteFounderTestArchetype = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => founderTestArchetypesApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['founder-test-archetypes'] })
            toast.success('Archetype deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}