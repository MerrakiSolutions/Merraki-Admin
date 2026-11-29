"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { TemplateForm } from "@/components/templates/TemplateForm";
import { useCreateTemplate } from "@/lib/hooks/useTemplates";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewTemplatePage() {
  const router = useRouter();
  const createMutation = useCreateTemplate();

  const handleSubmit = async (formData: FormData) => {
    await createMutation.mutateAsync(formData);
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
          title="New Template"
          description="Create a new financial model template for your store."
        />
      </div>

      <div className="bg-card rounded-xl border border-border p-6">
        <TemplateForm
          onSubmit={handleSubmit}
          isLoading={createMutation.isPending}
        />
      </div>
    </div>
  );
}
