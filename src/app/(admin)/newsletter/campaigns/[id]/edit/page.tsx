"use client";

import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { CampaignForm } from "@/components/newsletter/CampaignForm";
import { useCampaign, useUpdateCampaign } from "@/lib/hooks/useNewsletter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditCampaignPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: campaign, isLoading } = useCampaign(id);
  const updateMutation = useUpdateCampaign(id);

  const handleSubmit = async (data: {
    title: string;
    subject: string;
    content: any;
    categoryId?: string | null;
  }) => {
    await updateMutation.mutateAsync(data);
    router.push("/newsletter/campaigns");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/newsletter/campaigns">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={isLoading ? "Loading..." : `Edit: ${campaign?.title ?? ""}`}
          description="Update your campaign before sending."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full shimmer-bg" />
            <Skeleton className="h-10 w-full shimmer-bg" />
            <Skeleton className="h-64 w-full shimmer-bg" />
          </div>
        ) : campaign ? (
          <CampaignForm
            campaign={campaign}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
          />
        ) : (
          <p className="text-sm text-muted-foreground text-center py-12">
            Campaign not found.
          </p>
        )}
      </div>
    </div>
  );
}
