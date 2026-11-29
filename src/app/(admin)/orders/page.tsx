"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  useOrders,
  useDeleteOrder,
  useExportOrders,
} from "@/lib/hooks/useOrders";
import { Order } from "@/lib/api/orders";
import { DataTable } from "@/components/data-table/DataTable";
import { DataTablePagination } from "@/components/data-table/DataTablePagination";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { OrderAmount } from "@/components/orders/OrderAmount";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  MoreHorizontal,
  Trash2,
  Eye,
  Download,
  FileDown,
} from "lucide-react";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { formatDate, formatRelative } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function OrdersPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useOrders({
    page,
    limit: 15,
    search: debouncedSearch || undefined,
    status: status === "all" ? undefined : status,
    sort: sort as any,
  });

  const deleteMutation = useDeleteOrder();
  const exportMutation = useExportOrders();

  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: "id",
      header: "Order",
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-mono font-medium text-foreground">
            #{row.original.id.slice(0, 8).toUpperCase()}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatRelative(row.original.createdAt)}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "guestName",
      header: "Customer",
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-medium text-foreground">
            {row.original.guestName}
          </p>
          <p className="text-xs text-muted-foreground">
            {row.original.guestEmail}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "items",
      header: "Items",
      cell: ({ row }) => {
        const items = row.original.items;
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="cursor-default">
                  <p className="text-sm text-foreground">{items[0]?.title}</p>
                  {items.length > 1 && (
                    <Badge variant="outline" className="text-xs mt-0.5">
                      +{items.length - 1} more
                    </Badge>
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-[240px]">
                <ul className="text-xs space-y-1">
                  {items.map((item, i) => (
                    <li key={i}>• {item.title}</li>
                  ))}
                </ul>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      },
    },
    {
      accessorKey: "totalUsd",
      header: "Amount",
      cell: ({ row }) => <OrderAmount order={row.original} />,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "currencyCharged",
      header: "Payment",
      cell: ({ row }) => (
        <div>
          <Badge variant="outline" className="text-xs font-mono">
            {row.original.currencyCharged}
          </Badge>
          {row.original.razorpayPaymentId && (
            <p className="text-xs text-muted-foreground mt-0.5 font-mono">
              {row.original.razorpayPaymentId.slice(0, 12)}...
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const order = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 animate-scale-in">
              <DropdownMenuItem
                onClick={() => router.push(`/orders/${order.id}`)}
              >
                <Eye className="mr-2 h-4 w-4" /> View Details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeleteId(order.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  // Summary stats
  const paidCount = data?.data.filter((o) => o.status === "paid").length ?? 0;
  const pendingCount =
    data?.data.filter((o) => o.status === "pending").length ?? 0;

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Orders"
        description="Track and manage customer orders."
        actions={
          <Button
            variant="outline"
            onClick={() => exportMutation.mutate()}
            disabled={exportMutation.isPending}
            className="gap-2"
          >
            <FileDown className="h-4 w-4" />
            {exportMutation.isPending ? "Exporting..." : "Export CSV"}
          </Button>
        }
      />

      {/* Quick stats */}
      {data && (
        <div className="flex flex-wrap gap-3 animate-fade-in">
          {[
            {
              label: "Total",
              value: data.pagination.total,
              color: "bg-gray-100 text-gray-700",
            },
            {
              label: "Paid",
              value: paidCount,
              color: "bg-emerald-100 text-emerald-700",
            },
            {
              label: "Pending",
              value: pendingCount,
              color: "bg-amber-100 text-amber-700",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${stat.color}`}
            >
              <span>{stat.label}:</span>
              <span className="font-bold">{stat.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, order ID or payment ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={sort}
          onValueChange={(v) => {
            setSort(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="amount_high">Amount ↑</SelectItem>
            <SelectItem value="amount_low">Amount ↓</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyTitle="No orders found"
        emptyDescription="Orders will appear here once customers make purchases."
      />

      {data?.pagination && data.pagination.total > 0 && (
        <DataTablePagination
          pagination={data.pagination}
          onPageChange={setPage}
        />
      )}

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
          if (data?.data.length === 1 && page > 1) setPage(page - 1);
        }}
        isLoading={deleteMutation.isPending}
        title="Delete this order?"
        description="This will permanently delete the order record from the database. This cannot be undone."
      />
    </div>
  );
}
