"use client";

import { useParams, useRouter } from "next/navigation";
import { useOrder, useDeleteOrder } from "@/lib/hooks/useOrders";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { OrderAmount } from "@/components/orders/OrderAmount";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Trash2,
  Package,
  MapPin,
  CreditCard,
  Hash,
  Calendar,
  Globe,
  User,
  Mail,
} from "lucide-react";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: order, isLoading } = useOrder(id);
  const deleteMutation = useDeleteOrder();
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-5 animate-fade-in">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-lg shimmer-bg" />
          <div className="space-y-1.5">
            <Skeleton className="h-6 w-40 shimmer-bg" />
            <Skeleton className="h-4 w-24 shimmer-bg" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-48 w-full rounded-xl shimmer-bg" />
            <Skeleton className="h-40 w-full rounded-xl shimmer-bg" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-xl shimmer-bg" />
            <Skeleton className="h-32 w-full rounded-xl shimmer-bg" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <p className="text-muted-foreground">Order not found.</p>
        <Link href="/orders" className="mt-4">
          <Button variant="outline">Back to Orders</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link href="/orders">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 mt-0.5"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-foreground font-mono">
              #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setDeleteOpen(true)}
          className="text-destructive border-destructive/30 hover:bg-destructive/5 gap-2 shrink-0"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ── Left: main info ──────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          {/* Items */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/30">
              <p className="text-sm font-semibold text-foreground">
                Order Items ({order.items.length})
              </p>
            </div>
            <div className="divide-y divide-border">
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-accent/30 transition-colors"
                >
                  <div className="h-10 w-10 rounded-lg bg-brand-50 flex items-center justify-center shrink-0">
                    <Package className="h-5 w-5 text-brand-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                      {item.templateId.slice(0, 8)}...
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-foreground shrink-0">
                    {formatCurrency(item.priceUsd)}
                  </p>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="px-5 py-4 border-t border-border bg-muted/20 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">
                  {formatCurrency(order.subtotalUsd)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">
                  Total
                </span>
                <div className="text-right">
                  <p className="text-base font-bold text-foreground">
                    {formatCurrency(order.totalUsd)}
                  </p>
                  {order.currencyCharged === "INR" && (
                    <p className="text-xs text-muted-foreground">
                      ₹{Number(order.amountCharged).toLocaleString("en-IN")} INR
                      {order.exchangeRate && (
                        <span className="ml-1">
                          (1 USD = ₹{Number(order.exchangeRate).toFixed(2)})
                        </span>
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Billing address */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/30 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">
                Billing Address
              </p>
            </div>
            <div className="px-5 py-4 text-sm text-foreground space-y-0.5">
              {order.billingAddress.company && (
                <p className="font-medium">{order.billingAddress.company}</p>
              )}
              <p>{order.billingAddress.line1}</p>
              {order.billingAddress.line2 && (
                <p>{order.billingAddress.line2}</p>
              )}
              <p>
                {order.billingAddress.city}, {order.billingAddress.state}{" "}
                {order.billingAddress.zip}
              </p>
              <p>{order.billingAddress.country}</p>
            </div>
          </div>

          {/* Payment info */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/30 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">
                Payment Details
              </p>
            </div>
            <div className="px-5 py-4 space-y-3">
              <InfoRow
                icon={Hash}
                label="Razorpay Order ID"
                value={order.razorpayOrderId ?? "—"}
                mono
              />
              <InfoRow
                icon={Hash}
                label="Razorpay Payment ID"
                value={order.razorpayPaymentId ?? "—"}
                mono
              />
              <InfoRow
                icon={CreditCard}
                label="Currency"
                value={order.currencyCharged}
              />
              {order.exchangeRate && (
                <InfoRow
                  icon={Globe}
                  label="Exchange Rate"
                  value={`1 USD = ₹${Number(order.exchangeRate).toFixed(2)}`}
                />
              )}
              {order.ipAddress && (
                <InfoRow
                  icon={Globe}
                  label="IP Address"
                  value={order.ipAddress}
                  mono
                />
              )}
            </div>
          </div>
        </div>

        {/* ── Right: customer + meta ───────────────── */}
        <div className="space-y-4">
          {/* Customer */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/30">
              <p className="text-sm font-semibold text-foreground">Customer</p>
            </div>
            <div className="px-5 py-4 space-y-3">
              <InfoRow icon={User} label="Name" value={order.guestName} />
              <InfoRow icon={Mail} label="Email" value={order.guestEmail} />
            </div>
          </div>

          {/* Order meta */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/30">
              <p className="text-sm font-semibold text-foreground">
                Order Info
              </p>
            </div>
            <div className="px-5 py-4 space-y-3">
              <InfoRow
                icon={Hash}
                label="Order ID"
                value={`#${order.id.slice(0, 8).toUpperCase()}`}
                mono
              />
              <InfoRow
                icon={Calendar}
                label="Created"
                value={formatDate(order.createdAt, "MMM d, yyyy · h:mm a")}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Status</span>
                <StatusBadge status={order.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Invoice</span>
                {order.invoiceR2Key ? (
                  <Badge
                    variant="outline"
                    className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200"
                  >
                    Generated
                  </Badge>
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </div>
            </div>
          </div>

          {/* Download token */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border bg-muted/30">
              <p className="text-sm font-semibold text-foreground">
                Download Token
              </p>
            </div>
            <div className="px-5 py-4">
              <p className="text-xs font-mono text-muted-foreground break-all bg-muted p-3 rounded-lg">
                {order.downloadToken}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Customer uses this token to access their downloads. Fresh signed
                URLs are generated on each request.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete */}
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={async () => {
          await deleteMutation.mutateAsync(order.id);
          router.push("/orders");
        }}
        isLoading={deleteMutation.isPending}
        title="Delete this order?"
        description="This will permanently delete this order record. This cannot be undone."
      />
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-1.5 shrink-0">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <span
        className={`text-xs text-right break-all ${
          mono ? "font-mono text-foreground" : "text-foreground"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
