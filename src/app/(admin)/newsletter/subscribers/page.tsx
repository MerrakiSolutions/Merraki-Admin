"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  useSubscribers,
  useDeleteSubscriber,
  useExportSubscribers,
  useNewsletterCategories,
} from "@/lib/hooks/useNewsletter";
import { NewsletterSubscriber } from "@/lib/api/newsletter";
import { DataTable } from "@/components/data-table/DataTable";
import { DataTablePagination } from "@/components/data-table/DataTablePagination";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  MoreHorizontal,
  Trash2,
  FileDown,
  Mail,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { formatDate, formatRelative } from "@/lib/utils";

export default function SubscribersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [confirmed, setConfirmed] = useState("all");
  const [categoryId, setCategoryId] = useState("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);
  const { data: categories } = useNewsletterCategories();

  const { data, isLoading } = useSubscribers({
    page,
    limit: 20,
    search: debouncedSearch || undefined,
    confirmed: confirmed === "all" ? undefined : confirmed,
    categoryId: categoryId === "all" ? undefined : categoryId,
  });

  const deleteMutation = useDeleteSubscriber();
  const exportMutation = useExportSubscribers();

  const columns: ColumnDef<NewsletterSubscriber>[] = [
    {
      accessorKey: "email",
      header: "Subscriber",
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-brand-50 flex items-center justify-center shrink-0">
              <Mail className="h-4 w-4 text-brand-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                {s.name ?? s.email}
              </p>
              {s.name && (
                <p className="text-xs text-muted-foreground">{s.email}</p>
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "confirmed",
      header: "Status",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          {row.original.confirmed ? (
            <>
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              <span className="text-xs font-medium text-emerald-600">
                Confirmed
              </span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-amber-500" />
              <span className="text-xs font-medium text-amber-600">
                Pending
              </span>
            </>
          )}
        </div>
      ),
    },
    {
      accessorKey: "categoryIds",
      header: "Categories",
      cell: ({ row }) => {
        const ids = row.original.categoryIds;
        if (!ids.length) {
          return <span className="text-xs text-muted-foreground">All</span>;
        }
        return (
          <div className="flex flex-wrap gap-1">
            {ids.slice(0, 2).map((id) => {
              const cat = categories?.find((c) => c.id === id);
              return cat ? (
                <Badge key={id} variant="secondary" className="text-xs">
                  {cat.name}
                </Badge>
              ) : null;
            })}
            {ids.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{ids.length - 2}
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Subscribed",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatRelative(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36 animate-scale-in">
            <DropdownMenuItem
              onClick={() => setDeleteId(row.original.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Unsubscribe
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const confirmedCount = data?.data.filter((s) => s.confirmed).length ?? 0;
  const pendingCount = data?.data.filter((s) => !s.confirmed).length ?? 0;

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Subscribers"
        description="Manage your newsletter subscribers."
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
        <div className="flex flex-wrap gap-3">
          {[
            {
              label: "Total",
              value: data.pagination.total,
              color: "bg-gray-100 text-gray-700",
            },
            {
              label: "Confirmed",
              value: confirmedCount,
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
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={confirmed}
          onValueChange={(v) => {
            setConfirmed(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All subscribers</SelectItem>
            <SelectItem value="true">Confirmed</SelectItem>
            <SelectItem value="false">Pending</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={categoryId}
          onValueChange={(v) => {
            setCategoryId(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyTitle="No subscribers yet"
        emptyDescription="Subscribers will appear here once people sign up."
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
        }}
        isLoading={deleteMutation.isPending}
        title="Remove subscriber?"
        description="This will permanently remove this subscriber. They will no longer receive any newsletters."
      />
    </div>
  );
}
