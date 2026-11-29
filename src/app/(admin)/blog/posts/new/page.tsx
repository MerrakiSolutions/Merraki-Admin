"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { BlogPostForm } from "@/components/blog/BlogPostForm";
import { useCreatePost } from "@/lib/hooks/useBlog";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewBlogPostPage() {
  const router = useRouter();
  const createMutation = useCreatePost();

  const handleSubmit = async (formData: FormData) => {
    await createMutation.mutateAsync(formData);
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
          title="New Post"
          description="Write and publish a new blog post."
        />
      </div>
      <div className="bg-card rounded-xl border border-border p-6">
        <BlogPostForm
          onSubmit={handleSubmit}
          isLoading={createMutation.isPending}
        />
      </div>
    </div>
  );
}
