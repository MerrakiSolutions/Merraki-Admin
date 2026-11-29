import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { blogApi, BlogListParams } from '@/lib/api/blog'
import { toast } from 'sonner'
import { getApiError } from '@/lib/utils'

export const useBlogCategories = () =>
    useQuery({
        queryKey: ['blog-categories'],
        queryFn: async () => {
            const { data } = await blogApi.getCategories()
            return data.data
        },
    })

export const useBlogAuthors = () =>
    useQuery({
        queryKey: ['blog-authors'],
        queryFn: async () => {
            const { data } = await blogApi.getAuthors()
            return data.data
        },
    })

export const useBlogAuthor = (id: string) =>
    useQuery({
        queryKey: ['blog-authors', id],
        queryFn: async () => {
            const { data } = await blogApi.getAuthorById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useBlogPosts = (params: BlogListParams) =>
    useQuery({
        queryKey: ['blog-posts', params],
        queryFn: async () => {
            const { data } = await blogApi.list(params)
            return data
        },
        placeholderData: (prev) => prev,
    })

export const useBlogPost = (id: string) =>
    useQuery({
        queryKey: ['blog-posts', id],
        queryFn: async () => {
            const { data } = await blogApi.getById(id)
            return data.data
        },
        enabled: !!id,
    })

export const useCreatePost = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (formData: FormData) => blogApi.create(formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-posts'] })
            toast.success('Post created successfully.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdatePost = (id: string) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (formData: FormData) => blogApi.update(id, formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-posts'] })
            toast.success('Post updated successfully.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const usePublishPost = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => blogApi.publish(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-posts'] })
            toast.success('Post published.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeletePost = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => blogApi.delete(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-posts'] })
            toast.success('Post deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useCreateBlogCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (data: { name: string; slug?: string }) =>
            blogApi.createCategory(data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-categories'] })
            toast.success('Category created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateBlogCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: { name?: string; slug?: string } }) =>
            blogApi.updateCategory(id, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-categories'] })
            toast.success('Category updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteBlogCategory = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => blogApi.deleteCategory(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-categories'] })
            toast.success('Category deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useCreateAuthor = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (formData: FormData) => blogApi.createAuthor(formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-authors'] })
            toast.success('Author created.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useUpdateAuthor = (id: string) => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (formData: FormData) => blogApi.updateAuthor(id, formData),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-authors'] })
            toast.success('Author updated.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}

export const useDeleteAuthor = () => {
    const qc = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => blogApi.deleteAuthor(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['blog-authors'] })
            toast.success('Author deleted.')
        },
        onError: (err) => toast.error(getApiError(err)),
    })
}