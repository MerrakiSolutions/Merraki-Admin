"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  useContacts,
  useUpdateContactStatus,
  useExportContacts,
} from "@/lib/hooks/useContacts";
import { Contact } from "@/lib/api/contacts";
import { ContactDrawer } from "@/components/contacts/ContactDrawer";
import { DataTable } from "@/components/data-table/DataTable";
import { DataTablePagination } from "@/components/data-table/DataTablePagination";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Eye,
  FileDown,
  MessageSquare,
} from "lucide-react";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { formatRelative, truncate } from "@/lib/utils";

export default function ContactsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useContacts({
    page,
    limit: 20,
    search: debouncedSearch || undefined,
    status: status === "all" ? undefined : status,
    sort: sort as any,
  });

  const updateStatus = useUpdateContactStatus();
  const exportMutation = useExportContacts();

  const columns: ColumnDef<Contact>[] = [
    {
      accessorKey: "name",
      header: "From",
      cell: ({ row }) => {
        const c = row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-brand-50 flex items-center justify-center shrink-0">
              <MessageSquare className="h-4 w-4 text-brand-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{c.name}</p>
              <p className="text-xs text-muted-foreground">{c.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "message",
      header: "Message",
      cell: ({ row }) => (
        <p className="text-sm text-muted-foreground max-w-[280px] truncate">
          {truncate(row.original.message, 70)}
        </p>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "createdAt",
      header: "Received",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatRelative(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const c = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 animate-scale-in">
              <DropdownMenuItem onClick={() => setSelectedId(c.id)}>
                <Eye className="mr-2 h-4 w-4" /> View Message
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  updateStatus.mutate({ id: c.id, status: "read" })
                }
                disabled={c.status === "read" || updateStatus.isPending}
              >
                Mark as Read
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  updateStatus.mutate({ id: c.id, status: "replied" })
                }
                disabled={c.status === "replied" || updateStatus.isPending}
              >
                Mark as Replied
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  updateStatus.mutate({ id: c.id, status: "archived" })
                }
                disabled={c.status === "archived" || updateStatus.isPending}
              >
                Archive
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  // Status counts
  const newCount = data?.data.filter((c) => c.status === "new").length ?? 0;

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Contacts"
        description="Messages from your website contact form."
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
              label: "New",
              value: newCount,
              color: "bg-blue-100 text-blue-700",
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
            placeholder="Search by name, email or message..."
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
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="read">Read</SelectItem>
            <SelectItem value="replied">Replied</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={sort}
          onValueChange={(v) => {
            setSort(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Clickable rows */}
      <div
        className="rounded-xl border border-border overflow-hidden cursor-pointer"
        onClick={(e) => {
          const row = (e.target as HTMLElement).closest("tr[data-row-id]");
          if (row) setSelectedId(row.getAttribute("data-row-id"));
        }}
      >
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          isLoading={isLoading}
          emptyTitle="No contacts yet"
          emptyDescription="Contact form submissions will appear here."
        />
      </div>

      {data?.pagination && data.pagination.total > 0 && (
        <DataTablePagination
          pagination={data.pagination}
          onPageChange={setPage}
        />
      )}

      {/* Detail drawer */}
      <ContactDrawer
        contactId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
