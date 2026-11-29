"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/shared/PageHeader";
import { JobForm } from "@/components/jobs/JobForm";
import { useCreateJob } from "@/lib/hooks/useJobs";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { JobInput } from "@/lib/api/jobs";

export default function NewJobPage() {
  const router = useRouter();
  const createMutation = useCreateJob();

  const handleSubmit = async (data: JobInput) => {
    await createMutation.mutateAsync(data);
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
          title="New Job"
          description="Add an opening to the careers page."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        <JobForm onSubmit={handleSubmit} isLoading={createMutation.isPending} />
      </div>
    </div>
  );
}
