"use client";

import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { ArchetypeForm } from "@/components/founder-tests/ArchetypeForm";
import {
  useFounderTestArchetype,
  useUpdateFounderTestArchetype,
} from "@/lib/hooks/useFounderTestAdmin";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditArchetypePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: archetype, isLoading } = useFounderTestArchetype(id);
  const updateMutation = useUpdateFounderTestArchetype(id);

  const handleSubmit = async (data: any) => {
    await updateMutation.mutateAsync(data);
    router.push("/founder-test/archetypes");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/founder-test/archetypes">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={isLoading ? "Loading..." : `Edit: ${archetype?.title ?? ""}`}
          description="Update this result archetype."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full shimmer-bg" />
            <Skeleton className="h-24 w-full shimmer-bg" />
          </div>
        ) : archetype ? (
          <ArchetypeForm
            archetype={archetype}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
          />
        ) : (
          <p className="text-sm text-muted-foreground text-center py-12">
            Archetype not found.
          </p>
        )}
      </div>
    </div>
  );
}
