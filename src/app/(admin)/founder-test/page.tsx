"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import {
  useFounderTests,
  useFounderTestStats,
  useExportFounderTests,
} from "@/lib/hooks/useFounderTests";
import { useFounderTestMeta } from "@/lib/hooks/useFounderTestMeta";
import type { FounderTestResult } from "@/lib/api/founder-tests";
import { FounderTestDrawer } from "@/components/founder-tests/FounderTestDrawer";
import { ArchetypeBadge } from "@/components/founder-tests/ArchetypeBadge";
import { DataTable } from "@/components/data-table/DataTable";
import { DataTablePagination } from "@/components/data-table/DataTablePagination";
import { PageHeader } from "@/components/shared/PageHeader";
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
  Trophy,
  FlaskConical,
  ListChecks,
  Shapes,
  AlertTriangle,
} from "lucide-react";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { cn, formatRelative } from "@/lib/utils";

export default function FounderTestPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [resultType, setResultType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);
  const { data: stats } = useFounderTestStats();
  const { archetypes, questions, archetypeByKey, scoreMax, coverageGaps } =
    useFounderTestMeta();

  const { data, isLoading } = useFounderTests({
    page,
    limit: 20,
    search: debouncedSearch || undefined,
    resultType: resultType === "all" ? undefined : resultType,
    sort: sort as "newest" | "oldest",
  });

  const exportMutation = useExportFounderTests();

  // Filter options: every archetype, plus any stored key whose archetype was later deleted
  const filterOptions = useMemo(() => {
    const map = new Map<string, string>();
    archetypes.forEach((a) => map.set(a.archetypeKey, a.title));
    stats?.breakdown.forEach((b) => {
      if (b.resultType && !map.has(b.resultType))
        map.set(b.resultType, b.resultType);
    });
    return Array.from(map, ([value, label]) => ({ value, label }));
  }, [archetypes, stats]);

  // Config health warnings
  const warnings: string[] = [];
  const activeQuestionCount = questions.filter((q) => q.isActive).length;
  const activeArchetypeCount = archetypes.filter((a) => a.isActive).length;
  if (questions.length > 0 && activeQuestionCount === 0) {
    warnings.push("No active questions — the public test has nothing to show.");
  }
  if (questions.length > 0 && activeArchetypeCount === 0) {
    warnings.push(
      'No active archetypes — every submission will be saved as "unclassified".',
    );
  }
  coverageGaps.forEach(([from, to]) =>
    warnings.push(
      `Scores ${from}–${to} aren't covered by any archetype — those leads fall back to the middle archetype.`,
    ),
  );

  const columns: ColumnDef<FounderTestResult>[] = [
    {
      accessorKey: "leadName",
      header: "Lead",
      cell: ({ row }) => {
        const r = row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-brand-50 flex items-center justify-center shrink-0">
              <FlaskConical className="h-4 w-4 text-brand-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                {r.leadName}
              </p>
              <p className="text-xs text-muted-foreground">{r.leadEmail}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "leadCompany",
      header: "Company",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.leadCompany ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "resultType",
      header: "Archetype",
      cell: ({ row }) => {
        const key = row.original.resultType;
        return (
          <ArchetypeBadge
            resultKey={key}
            archetype={key ? archetypeByKey.get(key) : undefined}
          />
        );
      },
    },
    {
      accessorKey: "score",
      header: "Score",
      cell: ({ row }) => {
        const score = row.original.score;
        if (score == null)
          return <span className="text-muted-foreground text-xs">—</span>;
        return (
          <div className="flex items-center gap-1.5">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-sm font-semibold text-foreground tabular-nums">
              {score}
              {scoreMax > 0 && (
                <span className="text-xs font-normal text-muted-foreground">
                  /{scoreMax}
                </span>
              )}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Submitted",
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
          <DropdownMenuContent align="end" className="w-40 animate-scale-in">
            <DropdownMenuItem onClick={() => setSelectedId(row.original.id)}>
              <Eye className="mr-2 h-4 w-4" /> View Details
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Founder's Test"
        description="Lead submissions from the founder assessment."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/founder-test/questions">
              <Button variant="outline" className="gap-2">
                <ListChecks className="h-4 w-4" /> Questions
              </Button>
            </Link>
            <Link href="/founder-test/archetypes">
              <Button variant="outline" className="gap-2">
                <Shapes className="h-4 w-4" /> Archetypes
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => exportMutation.mutate()}
              disabled={exportMutation.isPending}
              className="gap-2"
            >
              <FileDown className="h-4 w-4" />
              {exportMutation.isPending ? "Exporting..." : "Export CSV"}
            </Button>
          </div>
        }
      />

      {/* Config health */}
      {warnings.length > 0 && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <ul className="text-xs text-amber-800 space-y-1">
            {warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Stats breakdown */}
      {stats && stats.totalSubmissions > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 animate-fade-in">
          {stats.breakdown.map((item) => {
            const key = item.resultType;
            const archetype = key ? archetypeByKey.get(key) : undefined;
            const selected = !!key && resultType === key;
            return (
              <button
                key={key ?? "unclassified"}
                disabled={!key}
                onClick={() => {
                  if (!key) return;
                  setResultType(selected ? "all" : key);
                  setPage(1);
                }}
                className={cn(
                  "rounded-xl border p-4 text-left transition-all duration-150 hover:shadow-warm disabled:cursor-default",
                  selected
                    ? "border-brand-300 bg-brand-50 shadow-warm"
                    : "bg-card border-border hover:border-brand-200",
                )}
              >
                <div className="flex items-center gap-1.5">
                  {archetype?.badge && (
                    <span className="text-sm">{archetype.badge}</span>
                  )}
                  <p className="text-xs font-medium text-muted-foreground truncate">
                    {archetype?.title ?? key ?? "Unclassified"}
                  </p>
                </div>
                <p className="text-xl font-bold text-foreground mt-0.5 tabular-nums">
                  {item.count}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {item.percentage}% of total
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Total */}
      {stats && (
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">
            {stats.totalSubmissions}
          </span>{" "}
          total submissions
          {resultType !== "all" && (
            <button
              onClick={() => {
                setResultType("all");
                setPage(1);
              }}
              className="ml-2 text-brand-600 hover:text-brand-700 underline text-xs"
            >
              Clear filter
            </button>
          )}
        </p>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email or company..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={resultType}
          onValueChange={(v) => {
            setResultType(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="Archetype" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All archetypes</SelectItem>
            {filterOptions.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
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

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyTitle="No submissions yet"
        emptyDescription="Founder test results will appear here once people complete the test."
      />

      {data?.pagination && data.pagination.total > 0 && (
        <DataTablePagination
          pagination={data.pagination}
          onPageChange={setPage}
        />
      )}

      <FounderTestDrawer
        resultId={selectedId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
