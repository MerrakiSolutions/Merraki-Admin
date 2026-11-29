"use client";

import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { BlogPostForm } from "@/components/blog/BlogPostForm";
import { useBlogPost, useUpdatePost } from "@/lib/hooks/useBlog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EditBlogPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: post, isLoading } = useBlogPost(id);
  const updateMutation = useUpdatePost(id);

  const handleSubmit = async (formData: FormData) => {
    await updateMutation.mutateAsync(formData);
    router.push("/blog/posts");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/blog/posts">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title={isLoading ? "Loading..." : `Edit: ${post?.title ?? ""}`}
          description="Update this blog post."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full shimmer-bg" />
            <Skeleton className="h-24 w-full shimmer-bg" />
            <Skeleton className="h-64 w-full shimmer-bg" />
          </div>
        ) : post ? (
          <BlogPostForm
            post={post}
            onSubmit={handleSubmit}
            isLoading={updateMutation.isPending}
          />
        ) : (
          <p className="text-sm text-muted-foreground text-center py-12">
            Post not found.
          </p>
        )}
      </div>
    </div>
  );
}
