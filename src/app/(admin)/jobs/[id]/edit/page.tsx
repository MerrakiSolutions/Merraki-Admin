"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/shared/PageHeader";
import { JobForm } from "@/components/jobs/JobForm";
import { useJob, useUpdateJob } from "@/lib/hooks/useJobs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import type { JobInput } from "@/lib/api/jobs";

export default function EditJobPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: job, isLoading } = useJob(id);
  const updateMutation = useUpdateJob(id);

  const handleSubmit = async (data: JobInput) => {
    await updateMutation.mutateAsync(data);
    router.push("/jobs");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/jobs">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={isLoading ? "Loading..." : `Edit: ${job?.title ?? ""}`}
          description="Update this opening."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full shimmer-bg" />
            <Skeleton className="h-24 w-full shimmer-bg" />
            <Skeleton className="h-48 w-full shimmer-bg" />
          </div>
        ) : job ? (
          <JobForm
            job={job}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
          />
        ) : (
          <p className="text-sm text-muted-foreground text-center py-12">
            Job not found.
          </p>
        )}
      </div>
    </div>
  );
}
