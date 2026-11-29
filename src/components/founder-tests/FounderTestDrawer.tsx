"use client";

import { useMemo, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { ArchetypeBadge } from "@/components/founder-tests/ArchetypeBadge";
import {
  useFounderTest,
  useDeleteFounderTest,
} from "@/lib/hooks/useFounderTests";
import { useFounderTestMeta } from "@/lib/hooks/useFounderTestMeta";
import {
  User,
  Mail,
  Building2,
  Calendar,
  Trash2,
  Trophy,
  Hash,
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface FounderTestDrawerProps {
  resultId: string | null;
  onClose: () => void;
}

export function FounderTestDrawer({
  resultId,
  onClose,
}: FounderTestDrawerProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: result, isLoading } = useFounderTest(resultId ?? "");
  const deleteMutation = useDeleteFounderTest();
  const { archetypeByKey, questionByKey, scoreMax } = useFounderTestMeta();

  const archetype = result?.resultType
    ? archetypeByKey.get(result.resultType)
    : undefined;

  const scorePercent =
    result?.score != null && scoreMax > 0
      ? Math.min(100, Math.round((result.score / scoreMax) * 100))
      : 0;

  const answerRows = useMemo(() => {
    if (!result?.answers) return [];
    return Object.entries(result.answers)
      .map(([key, raw]) => {
        const value = String(raw);
        const q = questionByKey.get(key);
        const option = q?.options.find((o) => o.value === value);
        return {
          key,
          order: q?.displayOrder ?? Number.MAX_SAFE_INTEGER,
          question: q?.question ?? key,
          answer:
            q?.type === "scale"
              ? `${value} / ${q.options.length}`
              : (option?.label ?? value),
          points: option?.score,
        };
      })
      .sort(
        (a, b) =>
          a.order - b.order ||
          a.key.localeCompare(b.key, undefined, { numeric: true }),
      );
  }, [result, questionByKey]);

  const handleDelete = async () => {
    if (!resultId) return;
    await deleteMutation.mutateAsync(resultId);
    setDeleteOpen(false);
    onClose();
  };

  return (
    <>
      <Sheet open={!!resultId} onOpenChange={(open) => !open && onClose()}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader className="pb-4 border-b border-border">
            <SheetTitle>Test Result</SheetTitle>
          </SheetHeader>

          {isLoading && (
            <div className="space-y-4 pt-6">
              <div className="flex items-start gap-3">
                <Skeleton className="h-12 w-12 rounded-xl shimmer-bg shrink-0" />
                <div className="flex-1 space-y-2 pt-1">
                  <Skeleton className="h-5 w-40 shimmer-bg" />
                  <Skeleton className="h-4 w-28 shimmer-bg" />
                </div>
              </div>
              <Skeleton className="h-24 w-full shimmer-bg" />
              <Skeleton className="h-32 w-full shimmer-bg" />
              <Skeleton className="h-10 w-full shimmer-bg" />
            </div>
          )}

          {!isLoading && !result && (
            <p className="text-sm text-muted-foreground pt-6 text-center">
              Result not found.
            </p>
          )}

          {!isLoading && result && (
            <div className="space-y-6 pt-6">
              {/* Lead header */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
                    <User className="h-6 w-6 text-brand-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold text-foreground truncate">
                      {result.leadName}
                    </p>
                    <div className="mt-1">
                      <ArchetypeBadge
                        resultKey={result.resultType}
                        archetype={archetype}
                      />
                    </div>
                  </div>

                  {result.score != null && (
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1 justify-end">
                        <Trophy className="h-4 w-4 text-amber-500" />
                        <span className="text-lg font-bold text-foreground tabular-nums">
                          {result.score}
                        </span>
                      </div>
                      {scoreMax > 0 && (
                        <p className="text-xs text-muted-foreground">
                          / {scoreMax} pts
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2 pl-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <a
                      href={`mailto:${result.leadEmail}`}
                      className="text-brand-600 hover:text-brand-700 transition-colors truncate"
                    >
                      {result.leadEmail}
                    </a>
                  </div>

                  {result.leadCompany && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{result.leadCompany}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>{formatDateTime(result.createdAt)}</span>
                  </div>

                  {result.ipAddress && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Hash className="h-3.5 w-3.5 shrink-0" />
                      <span className="font-mono text-xs">
                        {result.ipAddress}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Score bar */}
              {result.score != null && scoreMax > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Overall Score</span>
                    <span className="font-semibold text-foreground">
                      {result.score} / {scoreMax} pts ({scorePercent}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-700"
                      style={{ width: `${scorePercent}%` }}
                    />
                  </div>
                  {archetype && (
                    <p className="text-xs text-muted-foreground">
                      {archetype.minScore}–{archetype.maxScore} pts ·{" "}
                      {archetype.title}
                    </p>
                  )}
                </div>
              )}

              {/* Answers */}
              {answerRows.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Answers ({answerRows.length})
                  </p>
                  <div className="bg-muted/50 rounded-xl p-4">
                    {answerRows.map((row) => (
                      <div
                        key={row.key}
                        className="py-2.5 border-b border-border/50 last:border-0 space-y-1"
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-xs font-mono text-muted-foreground/60 uppercase shrink-0 pt-0.5">
                            {row.key}
                          </span>
                          <span className="text-xs text-muted-foreground leading-relaxed">
                            {row.question}
                          </span>
                        </div>
                        <div className="flex items-start justify-between gap-3 pl-7">
                          <span className="text-sm font-medium text-foreground leading-snug">
                            {row.answer}
                          </span>
                          {row.points != null && (
                            <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                              +{row.points} pts
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <a
                href={`mailto:${result.leadEmail}?subject=Your MerrakiSolutions Founder Profile${
                  archetype ? ` — ${archetype.title}` : ""
                }`}
                className="block"
              >
                <Button className="w-full bg-brand-500 hover:bg-brand-600 text-white gap-2">
                  <Mail className="h-4 w-4" />
                  Email This Lead
                </Button>
              </a>

              <div className="pt-2 border-t border-border">
                <Button
                  variant="outline"
                  className="w-full text-destructive border-destructive/30 hover:bg-destructive/5 gap-2"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Result
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title="Delete this result?"
        description="This will permanently delete this lead's test result. This cannot be undone."
      />
    </>
  );
}
