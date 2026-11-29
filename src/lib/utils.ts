import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import { AxiosError } from 'axios'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date, fmt = 'MMM d, yyyy') {
  return format(new Date(date), fmt)
}

export function formatDateTime(date: string | Date) {
  return format(new Date(date), 'MMM d, yyyy · h:mm a')
}

export function formatRelative(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatCurrency(amount: string | number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(Number(amount))
}

export function formatNumber(num: string | number) {
  return new Intl.NumberFormat('en-US').format(Number(num))
}

export function getApiError(error: unknown): string {
  if (error instanceof AxiosError) {
    // Our backend shape: { success: false, error: { code, message } }
    const backendMessage = error.response?.data?.error?.message
    if (backendMessage) return backendMessage

    // Fallback to validation details if present
    const details = error.response?.data?.error?.details
    if (Array.isArray(details) && details.length > 0) {
      return details[0]?.message ?? 'Validation failed'
    }

    // Fallback to HTTP status text
    if (error.response?.status === 401) return 'Invalid email or password.'
    if (error.response?.status === 403) return 'Your account has been deactivated.'
    if (error.response?.status === 404) return 'Resource not found.'
    if (error.response?.status === 409) return 'This already exists.'
    if (error.response?.status === 429) return 'Too many requests. Please slow down.'
    if (error.response?.status === 500) return 'Server error. Please try again later.'

    // Network error
    if (error.code === 'ECONNABORTED') return 'Request timed out. Check your connection.'
    if (error.code === 'ERR_NETWORK') return 'Network error. Check your connection.'

    return error.message || 'Something went wrong.'
  }

  if (error instanceof Error) return error.message
  return 'Something went wrong.'
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function truncate(str: string, length = 50) {
  return str.length > length ? `${str.slice(0, length)}...` : str
}

export function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function buildQueryString(params: Record<string, unknown>) {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '' && v !== null)
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&')
}