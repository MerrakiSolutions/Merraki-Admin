"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  useCampaigns,
  useDeleteCampaign,
  useSendCampaign,
  useNewsletterCategories,
} from "@/lib/hooks/useNewsletter";
import { NewsletterCampaign } from "@/lib/api/newsletter";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Send,
  Users,
  Loader2,
} from "lucide-react";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { formatDate, formatRelative } from "@/lib/utils";
import Link from "next/link";

export default function CampaignsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [sendId, setSendId] = useState<string | null>(null);
  const [sendTitle, setSendTitle] = useState("");

  const debouncedSearch = useDebounce(search);
  const { data: categories } = useNewsletterCategories();

  const { data, isLoading } = useCampaigns({
    page,
    limit: 15,
    search: debouncedSearch || undefined,
    status: status === "all" ? undefined : status,
  });

  const deleteMutation = useDeleteCampaign();
  const sendMutation = useSendCampaign();

  const columns: ColumnDef<NewsletterCampaign>[] = [
    {
      accessorKey: "title",
      header: "Campaign",
      cell: ({ row }) => {
        const c = row.original;
        return (
          <div>
            <p className="text-sm font-medium text-foreground">{c.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{c.subject}</p>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "categoryId",
      header: "Audience",
      cell: ({ row }) => {
        const cat = categories?.find((c) => c.id === row.original.categoryId);
        return (
          <Badge variant="outline" className="text-xs font-normal">
            {cat ? cat.name : "All subscribers"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "recipientCount",
      header: "Recipients",
      cell: ({ row }) => {
        const count = Number(row.original.recipientCount);
        return (
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-sm text-foreground tabular-nums">
              {count > 0 ? count.toLocaleString() : "—"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "sentAt",
      header: "Sent",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.sentAt ? formatRelative(row.original.sentAt) : "—"}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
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
        const c = row.original;
        const isSent = c.status === "sent";
        const isSending = c.status === "sending";

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 animate-scale-in">
              {!isSent && (
                <DropdownMenuItem
                  onClick={() =>
                    router.push(`/newsletter/campaigns/${c.id}/edit`)
                  }
                >
                  <Pencil className="mr-2 h-4 w-4" /> Edit
                </DropdownMenuItem>
              )}
              {!isSent && !isSending && (
                <DropdownMenuItem
                  onClick={() => {
                    setSendId(c.id);
                    setSendTitle(c.title);
                  }}
                  className="text-brand-600 focus:text-brand-600"
                >
                  <Send className="mr-2 h-4 w-4" /> Send Now
                </DropdownMenuItem>
              )}
              {isSending && (
                <DropdownMenuItem disabled>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...
                </DropdownMenuItem>
              )}
              {!isSending && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setDeleteId(c.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Campaigns"
        description="Create and send newsletter campaigns."
        actions={
          <Link href="/newsletter/campaigns/new">
            <Button className="bg-brand-500 hover:bg-brand-600 text-white gap-2">
              <Plus className="h-4 w-4" /> New Campaign
            </Button>
          </Link>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search campaigns..."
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
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="sending">Sending</SelectItem>
            <SelectItem value="sent">Sent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyTitle="No campaigns yet"
        emptyDescription="Create your first campaign to start sending newsletters."
      />

      {data?.pagination && data.pagination.total > 0 && (
        <DataTablePagination
          pagination={data.pagination}
          onPageChange={setPage}
        />
      )}

      {/* Send confirmation */}
      <AlertDialog
        open={!!sendId}
        onOpenChange={(open) => !open && setSendId(null)}
      >
        <AlertDialogContent className="animate-scale-in">
          <AlertDialogHeader>
            <AlertDialogTitle>Send campaign?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to send <strong>"{sendTitle}"</strong> to all
              confirmed subscribers in the selected audience. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sendMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!sendId) return;
                await sendMutation.mutateAsync(sendId);
                setSendId(null);
              }}
              disabled={sendMutation.isPending}
              className="bg-brand-500 hover:bg-brand-600 text-white"
            >
              {sendMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send Now
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete confirmation */}
      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
        isLoading={deleteMutation.isPending}
        title="Delete campaign?"
        description="This will permanently delete this campaign. This cannot be undone."
      />
    </div>
  );
}
