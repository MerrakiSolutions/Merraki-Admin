"use client";

import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { QuestionForm } from "@/components/founder-tests/QuestionForm";
import {
  useFounderTestQuestion,
  useUpdateFounderTestQuestion,
} from "@/lib/hooks/useFounderTestAdmin";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditFounderTestQuestionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: question, isLoading } = useFounderTestQuestion(id);
  const updateMutation = useUpdateFounderTestQuestion(id);

  const handleSubmit = async (data: any) => {
    await updateMutation.mutateAsync(data);
    router.push("/founder-test/questions");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/founder-test/questions">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={isLoading ? "Loading..." : `Edit: ${question?.question ?? ""}`}
          description="Update this question."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full shimmer-bg" />
            <Skeleton className="h-24 w-full shimmer-bg" />
          </div>
        ) : question ? (
          <QuestionForm
            question={question}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
          />
        ) : (
          <p className="text-sm text-muted-foreground text-center py-12">
            Question not found.
          </p>
        )}
      </div>
    </div>
  );
}
