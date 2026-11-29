import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { jobsApi, type JobInput } from '@/lib/api/jobs'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

export const useJobs = () =>
    useQuery({
        queryKey: ['jobs'],
        queryFn: async () => {
            const { data } = await jobsApi.list()
            return data.data
        },
    })

export const useJob = (id: string) =>
    useQuery({
        queryKey: ['jobs', id],
        queryFn: async () => {
            const { data } = await jobsApi.getById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useCreateJob = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: JobInput) => jobsApi.create(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['jobs'] })
            toast.success('Job created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateJob = (id: string) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: Partial<JobInput>) => jobsApi.update(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['jobs'] })
            toast.success('Job updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useToggleJob = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
            jobsApi.update(id, { isActive }),
        onSuccess: (_res, vars) => {
            qc.invalidateQueries({ queryKey: ['jobs'] })
            toast.success(vars.isActive ? 'Job published.' : 'Job unpublished.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteJob = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => jobsApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['jobs'] })
            toast.success('Job deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useApplyLinkSetting = () =>
    useQuery({
        queryKey: ['jobs-apply-link'],
        queryFn: async () => {
            const { data } = await jobsApi.getApplyLink()
            return data.data
        },
    })

export const useSetApplyLink = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (companyApplyUrl: string | null) => jobsApi.setApplyLink(companyApplyUrl),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['jobs-apply-link'] })
            toast.success('Company apply link saved.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}