"use client";

import { useDashboard } from "@/lib/hooks/useDashboard";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { SkeletonCard } from "@/components/shared/SkeletonTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { RevenueChart } from "@/components/charts/RevenueChart";
import { NewsletterChart } from "@/components/charts/NewsletterChart";
import { LeadBreakdownChart } from "@/components/charts/LeadBreakdownChart";
import { formatCurrency, formatRelative, truncate } from "@/lib/utils";
import {
  ShoppingCart,
  DollarSign,
  Package,
  FileText,
  Mail,
  MessageSquare,
  FlaskConical,
  Users,
  RefreshCw,
  ExternalLink,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

export default function DashboardPage() {
  const { data, isLoading, error, dataUpdatedAt } = useDashboard();
  const queryClient = useQueryClient();

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <PageHeader
        title="Dashboard"
        description="Welcome back — here's what's happening at MerrakiSolutions."
        actions={
          <div className="flex items-center gap-3">
            {dataUpdatedAt > 0 && (
              <p className="text-xs text-muted-foreground hidden sm:block">
                Updated {formatRelative(new Date(dataUpdatedAt))}
              </p>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={refresh}
              className="gap-2"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>
        }
      />

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 animate-scale-in">
          Failed to load dashboard data. Please refresh.
        </div>
      )}

      {/* ── Stat cards ─────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Revenue"
              value={formatCurrency(data?.overview.revenue.totalUsd ?? 0)}
              subtitle={`${formatCurrency(data?.overview.revenue.thisMonthUsd ?? 0)} this month`}
              icon={DollarSign}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
            />
            <StatCard
              title="Paid Orders"
              value={data?.overview.orders.paid ?? 0}
              subtitle={`${data?.overview.orders.thisMonth ?? 0} this month`}
              icon={ShoppingCart}
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />
            <StatCard
              title="Templates"
              value={data?.overview.templates.published ?? 0}
              subtitle={`${data?.overview.templates.total ?? 0} total`}
              icon={Package}
              iconBg="bg-brand-50"
              iconColor="text-brand-600"
            />
            <StatCard
              title="Blog Posts"
              value={data?.overview.blog.published ?? 0}
              subtitle={`${data?.overview.blog.total ?? 0} total`}
              icon={FileText}
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
            />
            <StatCard
              title="Subscribers"
              value={data?.overview.newsletter.confirmed ?? 0}
              subtitle={`${data?.overview.newsletter.total ?? 0} total signups`}
              icon={Mail}
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
            />
            <StatCard
              title="New Contacts"
              value={data?.overview.contacts.new ?? 0}
              subtitle={`${data?.overview.contacts.total ?? 0} total`}
              icon={MessageSquare}
              iconBg="bg-rose-50"
              iconColor="text-rose-600"
            />
            <StatCard
              title="Test Leads"
              value={data?.overview.leads.total ?? 0}
              subtitle={`${data?.overview.leads.thisMonth ?? 0} this month`}
              icon={FlaskConical}
              iconBg="bg-indigo-50"
              iconColor="text-indigo-600"
            />
            <StatCard
              title="Admins"
              value={data?.overview.admins.total ?? 0}
              subtitle="Active team members"
              icon={Users}
              iconBg="bg-gray-50"
              iconColor="text-gray-600"
            />
          </>
        )}
      </div>

      {/* ── Charts row ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div>
          <NewsletterChart />
        </div>
      </div>

      {/* ── Middle row ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top templates */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Top Templates
              </p>
              <p className="text-base font-semibold text-foreground mt-0.5">
                Best sellers
              </p>
            </div>
            <Link href="/templates">
              <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
                View all <ExternalLink className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-muted animate-pulse" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-40 rounded bg-muted animate-pulse" />
                    <div className="h-3 w-20 rounded bg-muted animate-pulse" />
                  </div>
                  <div className="h-3.5 w-16 rounded bg-muted animate-pulse" />
                </div>
              ))}
            </div>
          ) : !data?.topTemplates.length ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No sales data yet
            </p>
          ) : (
            <div className="space-y-1">
              {data.topTemplates.map((t, i) => (
                <div
                  key={t.templateId}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/50 transition-colors duration-150"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600 shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {t.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.orderCount} sale{t.orderCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(t.totalRevenue)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(t.priceUsd)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Lead breakdown */}
        <div className="bg-card rounded-xl border border-border p-5">
          <div className="mb-4">
            <p className="text-sm font-medium text-muted-foreground">
              Founder's Test
            </p>
            <p className="text-base font-semibold text-foreground mt-0.5">
              Lead archetypes
            </p>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center h-36">
              <div className="h-24 w-24 rounded-full bg-muted animate-pulse" />
            </div>
          ) : (
            <LeadBreakdownChart data={data?.leadBreakdown ?? []} />
          )}
        </div>
      </div>

      {/* ── Bottom row ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent orders */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Recent Orders
              </p>
              <p className="text-base font-semibold text-foreground mt-0.5">
                Latest transactions
              </p>
            </div>
            <Link href="/orders">
              <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
                View all <ExternalLink className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-32 rounded bg-muted animate-pulse" />
                    <div className="h-3 w-24 rounded bg-muted animate-pulse" />
                  </div>
                  <div className="h-5 w-12 rounded-full bg-muted animate-pulse" />
                </div>
              ))}
            </div>
          ) : !data?.recentOrders.length ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No orders yet
            </p>
          ) : (
            <div className="space-y-1">
              {data.recentOrders.slice(0, 8).map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/50 transition-colors duration-150 group"
                >
                  <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                    <ShoppingCart className="h-3.5 w-3.5 text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {order.guestName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {order.guestEmail}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(order.totalUsd)}
                    </p>
                    <StatusBadge status={order.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right column — contacts + leads */}
        <div className="space-y-4">
          {/* New contacts */}
          <div className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-foreground">
                New Contacts
              </p>
              <Link href="/contacts">
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                  View <ExternalLink className="h-3 w-3" />
                </Button>
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3.5 w-28 rounded bg-muted animate-pulse" />
                    <div className="h-3 w-40 rounded bg-muted animate-pulse" />
                  </div>
                ))}
              </div>
            ) : !data?.recentContacts.length ? (
              <p className="text-xs text-muted-foreground">No new contacts</p>
            ) : (
              <div className="space-y-3">
                {data.recentContacts.map((contact) => (
                  <div key={contact.id} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-foreground truncate">
                        {contact.name}
                      </p>
                      <StatusBadge status={contact.status} />
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {truncate(contact.message, 55)}
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      {formatRelative(contact.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent leads */}
          <div className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-foreground">
                Recent Leads
              </p>
              <Link href="/founder-test">
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
                  View <ExternalLink className="h-3 w-3" />
                </Button>
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="h-3.5 w-28 rounded bg-muted animate-pulse" />
                    <div className="h-3 w-20 rounded bg-muted animate-pulse" />
                  </div>
                ))}
              </div>
            ) : !data?.recentLeads.length ? (
              <p className="text-xs text-muted-foreground">No leads yet</p>
            ) : (
              <div className="space-y-3">
                {data.recentLeads.map((lead) => (
                  <div key={lead.id} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-foreground truncate">
                        {lead.leadName}
                      </p>
                      <span className="text-xs font-medium text-brand-600 shrink-0">
                        {lead.resultType}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {lead.leadCompany ?? lead.leadEmail}
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      {formatRelative(lead.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Activity feed ───────────────────────────── */}
      <div className="bg-card rounded-xl border border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Admin Activity
            </p>
            <p className="text-base font-semibold text-foreground mt-0.5">
              Recent actions
            </p>
          </div>
          <Link href="/settings/admins">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              Manage admins <ExternalLink className="h-3 w-3" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-muted animate-pulse shrink-0" />
                <div className="flex-1 space-y-1.5 pt-0.5">
                  <div className="h-3.5 w-48 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-24 rounded bg-muted animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : !data?.recentActivity.length ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            No activity yet
          </p>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />

            <div className="space-y-4">
              {data.recentActivity.map((item, i) => (
                <div
                  key={item.id}
                  className="flex items-start gap-4 pl-1 animate-fade-in"
                  style={{ animationDelay: `${i * 0.04}s` }}
                >
                  {/* Dot */}
                  <div className="relative z-10 h-7 w-7 rounded-full bg-card border-2 border-brand-300 flex items-center justify-center shrink-0">
                    <ActivityIcon action={item.action} />
                  </div>

                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-sm font-semibold text-foreground">
                        {item.adminName}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {actionLabel(item.action)}
                      </span>
                    </div>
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
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────

function actionLabel(action: string): string {
  const map: Record<string, string> = {
    login: "signed in",
    logout: "signed out",
    password_change: "changed their password",
    profile_update: "updated their profile",
    avatar_update: "updated their avatar",
  };
  return map[action] ?? action;
}

function ActivityIcon({ action }: { action: string }) {
  const size = "h-3 w-3";
  switch (action) {
    case "login":
      return <TrendingUp className={`${size} text-emerald-500`} />;
    case "logout":
      return <ExternalLink className={`${size} text-gray-400`} />;
    case "password_change":
      return <RefreshCw className={`${size} text-amber-500`} />;
    case "profile_update":
      return <Users className={`${size} text-blue-500`} />;
    case "avatar_update":
      return <Users className={`${size} text-purple-500`} />;
    default:
      return <TrendingUp className={`${size} text-brand-500`} />;
  }
}
