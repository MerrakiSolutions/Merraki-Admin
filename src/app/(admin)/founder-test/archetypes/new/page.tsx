"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { ArchetypeForm } from "@/components/founder-tests/ArchetypeForm";
import { useCreateFounderTestArchetype } from "@/lib/hooks/useFounderTestAdmin";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewArchetypePage() {
  const router = useRouter();
  const createMutation = useCreateFounderTestArchetype();

  const handleSubmit = async (data: any) => {
    await createMutation.mutateAsync(data);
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
          title="New Archetype"
          description="Define a new result type."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        <ArchetypeForm
          onSubmit={handleSubmit}
          isLoading={createMutation.isPending}
        />
      </div>
    </div>
  );
}
