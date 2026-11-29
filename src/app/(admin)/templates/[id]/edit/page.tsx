"use client";

import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { TemplateForm } from "@/components/templates/TemplateForm";
import { useTemplate, useUpdateTemplate } from "@/lib/hooks/useTemplates";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditTemplatePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: template, isLoading } = useTemplate(id);
  const updateMutation = useUpdateTemplate(id);

  const handleSubmit = async (formData: FormData) => {
    await updateMutation.mutateAsync(formData);
    router.push("/templates");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/templates">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={isLoading ? "Loading..." : `Edit: ${template?.title ?? ""}`}
          description="Update this template's details, file, or pricing."
        />
      </div>

      <div className="bg-card rounded-xl border border-border p-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full shimmer-bg" />
            <Skeleton className="h-24 w-full shimmer-bg" />
            <Skeleton className="h-48 w-full shimmer-bg" />
          </div>
        ) : template ? (
          <TemplateForm
            template={template}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
          />
        ) : (
          <p className="text-sm text-muted-foreground text-center py-12">
            Template not found.
          </p>
        )}
      </div>
    </div>
  );
}
