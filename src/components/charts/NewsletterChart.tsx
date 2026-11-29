'use client'

import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import { useNewsletterGrowth } from '@/lib/hooks/useDashboard'
import { formatDate } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const RANGES = [
  { label: '7d',  days: 7 },
  { label: '30d', days: 30 },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-xl shadow-warm-md px-4 py-3 text-sm">
      <p className="text-muted-foreground text-xs mb-1">
        {formatDate(label, 'MMM d, yyyy')}
      </p>
      <p className="font-bold text-foreground">
        {payload[0]?.value} new subscriber{payload[0]?.value !== 1 ? 's' : ''}
      </p>
    </div>
  )
}

export function NewsletterChart() {
  const [days, setDays] = useState(30)
  const { data, isLoading } = useNewsletterGrowth(days)

  const total = data?.reduce((s, d) => s + d.signups, 0) ?? 0

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Newsletter Growth</p>
          {isLoading ? (
            <Skeleton className="h-7 w-20 mt-1 shimmer-bg" />
          ) : (
            <p className="text-2xl font-bold text-foreground tabular-nums">
              +{total} <span className="text-base font-normal text-muted-foreground">confirmed</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setDays(r.days)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150',
                days === r.days
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-40 w-full shimmer-bg rounded-lg" />
      ) : (
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(30 20% 92%)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'hsl(20 10% 45%)' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatDate(v, days <= 7 ? 'EEE' : 'MMM d')}
              interval={days <= 7 ? 0 : Math.floor((data?.length ?? 0) / 6)}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'hsl(20 10% 45%)' }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              width={30}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="signups"
              fill="#f97316"
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}