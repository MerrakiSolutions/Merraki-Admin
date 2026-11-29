"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  useJobs,
  useDeleteJob,
  useToggleJob,
  useApplyLinkSetting,
  useSetApplyLink,
} from "@/lib/hooks/useJobs";
import type { Job } from "@/lib/api/jobs";
import { DataTable } from "@/components/data-table/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Link2,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

const URL_PATTERN = /^https?:\/\/\S+$/i;

// ── Company-wide fallback link ────────────────────────────────────────────────

function ApplyLinkCard() {
  const { data, isLoading } = useApplyLinkSetting();
  const setMutation = useSetApplyLink();
  const [value, setValue] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (data && !dirty) setValue(data.companyApplyUrl ?? "");
  }, [data, dirty]);

  const trimmed = value.trim();
  const invalid = trimmed !== "" && !URL_PATTERN.test(trimmed);

  const save = () => {
    if (invalid) return;
    setMutation.mutate(trimmed === "" ? null : trimmed, {
      onSuccess: () => setDirty(false),
    });
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Link2 className="h-4 w-4 text-muted-foreground" />
        <p className="text-sm font-semibold text-foreground">
          Company-wide apply link
        </p>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">
        Used for any job that has no link of its own — for example your Naukri
        company page. A job&apos;s own link always wins.
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          type="url"
          value={value}
          disabled={isLoading}
          onChange={(e) => {
            setValue(e.target.value);
            setDirty(true);
          }}
          placeholder="https://www.naukri.com/merraki-solutions-jobs-careers-..."
          className={invalid ? "border-destructive" : ""}
        />
        <Button
          onClick={save}
          disabled={!dirty || invalid || setMutation.isPending}
          className="bg-brand-500 hover:bg-brand-600 text-white shrink-0"
        >
          {setMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Save"
          )}
        </Button>
      </div>
      {invalid && (
        <p className="text-xs text-destructive">
          Must start with http:// or https://
        </p>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function JobsPage() {
  const router = useRouter();
  const { data: jobs, isLoading } = useJobs();
  const { data: applyLink } = useApplyLinkSetting();
  const toggleMutation = useToggleJob();
  const deleteMutation = useDeleteJob();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const companyUrl = applyLink?.companyApplyUrl ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (jobs ?? []).filter((j) => {
      if (status === "active" && !j.isActive) return false;
      if (status === "inactive" && j.isActive) return false;
      if (!q) return true;
      return [j.title, j.team, j.location, j.type].some((f) =>
        f.toLowerCase().includes(q),
      );
    });
  }, [jobs, search, status]);

  const activeCount = (jobs ?? []).filter((j) => j.isActive).length;
  const missingLinkCount = (jobs ?? []).filter(
    (j) => j.isActive && !j.applyUrl && !companyUrl,
  ).length;

  const columns: ColumnDef<Job>[] = [
    {
      accessorKey: "title",
      header: "Job",
      cell: ({ row }) => {
        const j = row.original;
        return (
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate max-w-[260px]">
              {j.title}
            </p>
            <p className="text-xs text-muted-foreground">/{j.slug}</p>
          </div>
        );
      },
    },
    {
      accessorKey: "team",
      header: "Team",
      cell: ({ row }) => (
        <Badge variant="secondary" className="text-xs font-normal">
          {row.original.team}
        </Badge>
      ),
    },
    {
      id: "typeLocation",
      header: "Type · Location",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.type} · {row.original.location}
        </span>
      ),
    },
    {
      id: "applyLink",
      header: "Apply link",
      cell: ({ row }) => {
        const j = row.original;
        if (j.applyUrl) {
          return (
            <a
              href={j.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5 hover:bg-emerald-100 transition-colors"
            >
              Job link <ExternalLink className="h-3 w-3" />
            </a>
          );
        }
        if (companyUrl) {
          return (
            <Badge variant="outline" className="text-xs font-normal">
              Company link
            </Badge>
          );
        }
        return (
          <Badge
            variant="outline"
            className="text-xs bg-amber-50 text-amber-700 border-amber-200 font-normal"
          >
            No link
          </Badge>
        );
      },
    },
    {
      accessorKey: "isActive",
      header: "Published",
      cell: ({ row }) => {
        const j = row.original;
        const pending =
          toggleMutation.isPending && toggleMutation.variables?.id === j.id;
        return (
          <Switch
            checked={j.isActive}
            disabled={pending}
            onCheckedChange={(v) =>
              toggleMutation.mutate({ id: j.id, isActive: v })
            }
          />
        );
      },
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
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 animate-scale-in">
            <DropdownMenuItem
              onClick={() => router.push(`/jobs/${row.original.id}/edit`)}
            >
              <Pencil className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setDeleteId(row.original.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Jobs"
        description="Post and manage openings shown on the careers page."
        actions={
          <Link href="/jobs/new">
            <Button className="bg-brand-500 hover:bg-brand-600 text-white gap-2">
              <Plus className="h-4 w-4" /> New Job
            </Button>
          </Link>
        }
      />

      <ApplyLinkCard />

      {/* Quick stats */}
      {jobs && (
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
            <span>Total:</span>
            <span className="font-bold">{jobs.length}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium bg-emerald-100 text-emerald-700">
            <span>Published:</span>
            <span className="font-bold">{activeCount}</span>
          </div>
          {missingLinkCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium bg-amber-100 text-amber-700">
              <span>Published without apply link:</span>
              <span className="font-bold">{missingLinkCount}</span>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by title, team or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Published</SelectItem>
            <SelectItem value="inactive">Unpublished</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyTitle="No jobs yet"
        emptyDescription="Create your first job to show it on the careers page."
      />

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
        isLoading={deleteMutation.isPending}
        title="Delete this job?"
        description="This permanently removes the job from the database and the careers page. To hide it temporarily, unpublish it instead."
      />
    </div>
  );
}
