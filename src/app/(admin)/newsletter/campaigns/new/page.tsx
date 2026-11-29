"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { CampaignForm } from "@/components/newsletter/CampaignForm";
import { useCreateCampaign } from "@/lib/hooks/useNewsletter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewCampaignPage() {
  const router = useRouter();
  const createMutation = useCreateCampaign();

  const handleSubmit = async (data: {
    title: string;
    subject: string;
    content: any;
    categoryId?: string | null;
  }) => {
    await createMutation.mutateAsync(data);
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
          title="New Campaign"
          description="Create a newsletter campaign to send to your subscribers."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        <CampaignForm
          onSubmit={handleSubmit}
          isLoading={createMutation.isPending}
        />
      </div>
    </div>
  );
}
