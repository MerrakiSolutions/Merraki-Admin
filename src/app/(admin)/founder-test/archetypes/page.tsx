"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useFounderTestArchetypes,
  useDeleteFounderTestArchetype,
} from "@/lib/hooks/useFounderTestAdmin";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Pencil, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function FounderTestArchetypesPage() {
  const router = useRouter();
  const { data: archetypes, isLoading } = useFounderTestArchetypes();
  const deleteMutation = useDeleteFounderTestArchetype();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/founder-test">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title="Result Archetypes"
          description="Manage the personality types shown at the end of the test, based on score ranges."
          actions={
            <Link href="/founder-test/archetypes/new">
              <Button className="bg-brand-500 hover:bg-brand-600 text-white gap-2">
                <Plus className="h-4 w-4" /> New Archetype
              </Button>
            </Link>
          }
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-24 bg-card rounded-xl border border-border animate-pulse"
            />
          ))}
        </div>
      ) : !archetypes?.length ? (
        <div className="rounded-xl border-2 border-dashed border-border p-12 text-center space-y-3">
          <p className="text-sm font-medium text-foreground">
            No archetypes yet
          </p>
          <p className="text-xs text-muted-foreground">
            Add archetypes to define what result each score range produces.
          </p>
          <Link href="/founder-test/archetypes/new">
            <Button
              size="sm"
              className="bg-brand-500 hover:bg-brand-600 text-white"
            >
              <Plus className="mr-2 h-3.5 w-3.5" /> Add First Archetype
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {archetypes.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-4 bg-card rounded-xl border border-border px-4 py-3.5 hover:border-brand-200 hover:shadow-warm transition-all"
            >
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                style={{
                  backgroundColor: `${a.color}15`,
                  border: `1px solid ${a.color}30`,
                }}
              >
                {a.badge}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-foreground">
                    {a.title}
                  </p>
                  <Badge variant="outline" className="text-xs font-mono">
                    {a.archetypeKey}
                  </Badge>
                  {!a.isActive && (
                    <Badge
                      variant="outline"
                      className="text-xs bg-gray-50 text-gray-500"
                    >
                      Inactive
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-md">
                  {a.description}
                </p>
              </div>

              <Badge variant="secondary" className="text-xs font-mono shrink-0">
                {a.minScore}–{a.maxScore} pts
              </Badge>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-40 animate-scale-in"
                >
                  <DropdownMenuItem
                    onClick={() =>
                      router.push(`/founder-test/archetypes/${a.id}/edit`)
                    }
                  >
                    <Pencil className="mr-2 h-4 w-4" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setDeleteId(a.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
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
        title="Delete archetype?"
        description="Leads already scored with this archetype will keep the stored label, but new submissions in this score range will fall back to another archetype. This cannot be undone."
      />
    </div>
  );
}
