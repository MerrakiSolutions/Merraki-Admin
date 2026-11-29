'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Skeleton } from '@/components/ui/skeleton'
import { useQuery } from '@tanstack/react-query'
import { authApi } from '@/lib/api/auth'
import { AdminUser, ActivityLog } from '@/types/auth'
import {
  TrendingUp, LogOut, ShieldCheck,
  User, Camera, Globe, Calendar,
} from 'lucide-react'
import { formatDateTime, formatRelative, getInitials } from '@/lib/utils'

interface AdminActivityDrawerProps {
  admin: AdminUser | null
  onClose: () => void
}

const ACTION_CONFIG: Record<
  string,
  { label: string; icon: React.ElementType; color: string }
> = {
  login: {
    label: 'Signed in',
    icon: TrendingUp,
    color: 'text-emerald-500',
  },
  logout: {
    label: 'Signed out',
    icon: LogOut,
    color: 'text-gray-400',
  },
  password_change: {
    label: 'Changed password',
    icon: ShieldCheck,
    color: 'text-amber-500',
  },
  profile_update: {
    label: 'Updated profile',
    icon: User,
    color: 'text-blue-500',
  },
  avatar_update: {
    label: 'Updated avatar',
    icon: Camera,
    color: 'text-purple-500',
  },
}
export function AdminActivityDrawer({
  admin,
  onClose,
}: AdminActivityDrawerProps) {
  const { data: activityData, isLoading } = useQuery({
    queryKey: ['admin-activity', admin?.id],
    queryFn: async () => {
      if (!admin) return null
      const { data } = await authApi.getAdminActivity(admin.id, {
        page: 1,
        limit: 30,
      })
      return data
    },
    enabled: !!admin,
  })

  const activity: ActivityLog[] = activityData?.data ?? []

  return (
    <Sheet open={!!admin} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-border">
          <SheetTitle>Admin Activity</SheetTitle>
        </SheetHeader>

        {admin && (
          <div className="space-y-6 pt-6">
            {/* Admin info */}
            <div className="flex items-center gap-4">
              <Avatar className="h-14 w-14 border-2 border-border">
                <AvatarImage src={admin.avatarUrl ?? undefined} />
                <AvatarFallback className="bg-brand-100 text-brand-700 text-base font-bold">
                  {getInitials(admin.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-base font-semibold text-foreground truncate">
                  {admin.name}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  {admin.email}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <StatusBadge status={admin.role} />
                  <StatusBadge status={admin.isActive ? 'active' : 'inactive'} />
                </div>
              </div>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  icon: Calendar,
                  label: 'Joined',
                  value: formatDateTime(admin.createdAt),
                },
                {
                  icon: TrendingUp,
                  label: 'Last Login',
                  value: admin.lastLoginAt
                    ? formatRelative(admin.lastLoginAt)
                    : 'Never',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-muted/50 rounded-xl p-3 space-y-1"
                >
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <item.icon className="h-3 w-3" />
                    {item.label}
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Activity log */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Recent Activity
              </p>

              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Skeleton className="h-7 w-7 rounded-full shrink-0 shimmer-bg" />
                      <div className="flex-1 space-y-1.5 pt-0.5">
                        <Skeleton className="h-3.5 w-32 shimmer-bg" />
                        <Skeleton className="h-3 w-24 shimmer-bg" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !activity.length ? (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No activity recorded yet
                </p>
              ) : (
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-3.5 top-2 bottom-2 w-px bg-border" />

                  <div className="space-y-4">
                    {activity.map((item, i) => {
                      const config =
                        ACTION_CONFIG[item.action] ?? {
                          label: item.action,
                          icon: Globe,
                          color: 'text-muted-foreground',
                        }
                      const Icon = config.icon

                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-3 animate-fade-in"
                          style={{ animationDelay: `${i * 0.03}s` }}
                        >
                          {/* Dot */}
                          <div className="relative z-10 h-7 w-7 rounded-full bg-card border-2 border-border flex items-center justify-center shrink-0">
                            <Icon className={`h-3 w-3 ${config.color}`} />
                          </div>

                          <div className="flex-1 min-w-0 pt-0.5">
                            <p className="text-sm font-medium text-foreground">
                              {config.label}
                            </p>
                            <div className="flex items-center gap-3 mt-0.5">
                              <span className="text-xs text-muted-foreground">
                                {formatRelative(item.createdAt)}
                              </span>
                              {item.ipAddress && (
                                <span className="text-xs text-muted-foreground/60 font-mono hidden sm:block">
                                  {item.ipAddress}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}