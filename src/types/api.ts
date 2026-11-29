export interface ApiResponse<T> {
    success: boolean
    data: T
}

export interface ApiListResponse<T> {
    success: boolean
    data: T[]
    pagination: PaginationMeta
}

export interface ApiError {
    success: false
    error: {
        code: string
        message: string
        details?: unknown
    }
}

export interface PaginationMeta {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
}

export interface ListParams {
    page?: number
    limit?: number
    search?: string
    sort?: string
    status?: string
    [key: string]: string | number | boolean | undefined
}