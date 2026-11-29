"use client";

import { useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { RichTextEditor } from "@/components/forms/RichTextEditor";
import { useBlogCategories, useBlogAuthors } from "@/lib/hooks/useBlog";
import { blogApi, BlogPost } from "@/lib/api/blog";
import { Upload, X, Loader2, Plus, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

const schema = z.object({
  title: z.string().min(2, "Title is required"),
  excerpt: z.string().optional(),
  authorId: z.string().optional(),
  categoryId: z.string().optional(),
  tags: z.array(z.string()),
  status: z.enum(["draft", "published", "archived"]),
  seoTitle: z.string().max(500).optional(),
  seoDescription: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface BlogPostFormProps {
  post?: BlogPost;
  onSubmit: (formData: FormData) => Promise<void>;
  isLoading?: boolean;
}

export function BlogPostForm({ post, onSubmit, isLoading }: BlogPostFormProps) {
  const { data: categories } = useBlogCategories();
  const { data: authors } = useBlogAuthors();
  const [content, setContent] = useState<any>(post?.content ?? null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    post?.coverImageUrl ?? null,
  );
  const [tagInput, setTagInput] = useState("");
  const [showSeo, setShowSeo] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: post?.title ?? "",
      excerpt: post?.excerpt ?? "",
      authorId: post?.authorId ?? undefined,
      categoryId: post?.categoryId ?? undefined,
      tags: post?.tags ?? [],
      status: post?.status ?? "draft",
      seoTitle: post?.seoTitle ?? "",
      seoDescription: post?.seoDescription ?? "",
    },
  });

  const tags = form.watch("tags");

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (!tag || tags.includes(tag)) return;
    form.setValue("tags", [...tags, tag]);
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    form.setValue(
      "tags",
      tags.filter((t) => t !== tag),
    );
  };

  const handleCoverChange = (file: File) => {
    setCoverImageFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (values: FormValues) => {
    const formData = new FormData();
    formData.append("title", values.title);
    if (values.excerpt) formData.append("excerpt", values.excerpt);
    if (content) formData.append("content", JSON.stringify(content));
    if (values.authorId && values.authorId !== "none") {
      formData.append("authorId", values.authorId);
    }
    if (values.categoryId && values.categoryId !== "none") {
      formData.append("categoryId", values.categoryId);
    }
    formData.append("tags", JSON.stringify(values.tags));
    formData.append("status", values.status);
    if (values.seoTitle) formData.append("seoTitle", values.seoTitle);
    if (values.seoDescription)
      formData.append("seoDescription", values.seoDescription);
    if (coverImageFile) formData.append("cover_image", coverImageFile);
    await onSubmit(formData);
  };

  // TipTap image upload for blog content
  const uploadBlogImage = async (file: File) => {
    const { data } = await blogApi.uploadImage(file);
    return { url: data.data.url };
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Main ──────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Write a compelling title..."
              className={cn(
                "text-base font-medium h-11",
                form.formState.errors.title && "border-destructive",
              )}
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* Excerpt */}
          <div className="space-y-1.5">
            <Label htmlFor="excerpt">Excerpt</Label>
            <p className="text-xs text-muted-foreground">
              Short summary shown in blog listing.
            </p>
            <Textarea
              id="excerpt"
              placeholder="Write a short summary..."
              rows={2}
              {...form.register("excerpt")}
            />
          </div>

          {/* Cover image */}
          <div className="space-y-1.5">
            <Label>Cover Image</Label>
            <input
              ref={coverInputRef}
              type="file"
              className="hidden"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleCoverChange(file);
              }}
            />
            {coverPreview ? (
              <div className="relative rounded-xl overflow-hidden border border-border group">
                <Image
                  src={coverPreview}
                  alt="Cover preview"
                  width={800}
                  height={300}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => coverInputRef.current?.click()}
                  >
                    Change
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setCoverImageFile(null);
                      setCoverPreview(null);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => coverInputRef.current?.click()}
                className="border-2 border-dashed rounded-xl p-8 flex flex-col items-center gap-3 cursor-pointer hover:border-brand-300 hover:bg-accent/30 transition-all duration-200"
              >
                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                  <ImageIcon className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-foreground">
                    Click to upload cover image
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    JPEG, PNG, or WebP — recommended 1200×630
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Content editor */}
          <div className="space-y-1.5">
            <Label>
              Content <span className="text-destructive">*</span>
            </Label>
            <RichTextEditor
              content={content}
              onChange={setContent}
              placeholder="Start writing your blog post..."
              uploadImageFn={uploadBlogImage}
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                onClick={addTag}
                className="shrink-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="gap-1 cursor-pointer hover:bg-destructive/10"
                    onClick={() => removeTag(tag)}
                  >
                    {tag}
                    <X className="h-3 w-3" />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* SEO */}
          <div className="border border-border rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSeo(!showSeo)}
              className="w-full flex items-center justify-between px-4 py-3 bg-muted/30 hover:bg-muted/50 transition-colors text-sm font-medium text-foreground"
            >
              SEO Settings
              <span
                className={cn(
                  "text-muted-foreground transition-transform duration-200",
                  showSeo && "rotate-180",
                )}
              >
                ▼
              </span>
            </button>
            {showSeo && (
              <div className="p-4 space-y-4 animate-fade-in">
                <div className="space-y-1.5">
                  <Label htmlFor="seoTitle">SEO Title</Label>
                  <Input
                    id="seoTitle"
                    placeholder="SEO optimised title..."
                    {...form.register("seoTitle")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="seoDescription">SEO Description</Label>
                  <Textarea
                    id="seoDescription"
                    placeholder="Meta description (150–160 chars)..."
                    rows={2}
                    {...form.register("seoDescription")}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar ───────────────────────────────── */}
        <div className="space-y-4">
          {/* Publishing */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            <p className="text-sm font-semibold text-foreground">Publishing</p>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {/* Author */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-foreground">Author</p>
            <Controller
              control={form.control}
              name="authorId"
              render={({ field }) => (
                <Select
                  value={field.value ?? "none"}
                  onValueChange={(v) =>
                    field.onChange(v === "none" ? undefined : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select author..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No author</SelectItem>
                    {authors?.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Category */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-foreground">Category</p>
            <Controller
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <Select
                  value={field.value ?? "none"}
                  onValueChange={(v) =>
                    field.onChange(v === "none" ? undefined : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No category</SelectItem>
                    {categories?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full bg-brand-500 hover:bg-brand-600 text-white h-11 font-semibold"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {post ? "Updating..." : "Creating..."}
              </>
            ) : post ? (
              "Update Post"
            ) : (
              "Create Post"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
