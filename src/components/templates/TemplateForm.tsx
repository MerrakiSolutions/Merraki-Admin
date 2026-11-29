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
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { RichTextEditor } from "@/components/forms/RichTextEditor";
import { useTemplateCategories } from "@/lib/hooks/useTemplates";
import { Template } from "@/lib/api/templates";
import {
  Upload,
  X,
  FileText,
  Image as ImageIcon,
  Loader2,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

const schema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  priceUsd: z.string().min(1, "Price is required"),
  categoryId: z.string().optional(),
  tags: z.array(z.string()),
  featured: z.boolean(),
  status: z.enum(["draft", "published", "archived"]),
});

type FormValues = z.infer<typeof schema>;

interface TemplateFormProps {
  template?: Template;
  onSubmit: (formData: FormData) => Promise<void>;
  isLoading?: boolean;
}

export function TemplateForm({
  template,
  onSubmit,
  isLoading,
}: TemplateFormProps) {
  const { data: categories } = useTemplateCategories();
  const [longDescription, setLongDescription] = useState<any>(
    template?.longDescription ?? null,
  );
  const [tagInput, setTagInput] = useState("");
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [previewImages, setPreviewImages] = useState<File[]>([]);
  const [existingPreviews] = useState(template?.previewImages ?? []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: template?.title ?? "",
      description: template?.description ?? "",
      priceUsd: template?.priceUsd ?? "0",
      categoryId: template?.categoryId ?? undefined,
      tags: template?.tags ?? [],
      featured: template?.featured ?? false,
      status: template?.status ?? "draft",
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

  const handleSubmit = async (values: FormValues) => {
    const formData = new FormData();

    formData.append("title", values.title);
    if (values.description) formData.append("description", values.description);
    if (longDescription)
      formData.append("longDescription", JSON.stringify(longDescription));
    formData.append("priceUsd", parseFloat(values.priceUsd).toFixed(2)); // ← convert here
    if (values.categoryId && values.categoryId !== "none") {
      formData.append("categoryId", values.categoryId);
    }
    formData.append("tags", JSON.stringify(values.tags));
    formData.append("featured", String(values.featured));
    formData.append("status", values.status);

    if (templateFile) formData.append("template_file", templateFile);
    previewImages.forEach((img) => formData.append("preview_images", img));

    await onSubmit(formData);
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Main content ─────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">
              Template Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g. Budget Planner 2025"
              {...form.register("title")}
              className={
                form.formState.errors.title ? "border-destructive" : ""
              }
            />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* Short description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Short Description</Label>
            <Textarea
              id="description"
              placeholder="A brief summary shown in the store listing..."
              rows={3}
              {...form.register("description")}
            />
          </div>

          {/* Rich text editor */}
          <div className="space-y-1.5">
            <Label>Full Description</Label>
            <p className="text-xs text-muted-foreground">
              Detailed description with formatting, shown on the template detail
              page.
            </p>
            <RichTextEditor
              content={longDescription}
              onChange={setLongDescription}
              placeholder="Write a detailed description..."
            />
          </div>

          {/* Template file upload */}
          <div className="space-y-1.5">
            <Label>
              Template File{" "}
              {!template && <span className="text-destructive">*</span>}
            </Label>
            <p className="text-xs text-muted-foreground">
              {template
                ? "Upload a new file to replace the existing one."
                : "Upload the Excel, PDF, or other file customers will download."}
            </p>
            <div
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "border-2 border-dashed rounded-xl p-6 flex flex-col items-center gap-3 cursor-pointer transition-all duration-200",
                templateFile
                  ? "border-brand-300 bg-brand-50"
                  : "border-border hover:border-brand-300 hover:bg-accent/30",
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".xlsx,.xls,.pdf,.csv,.pptx,.docx"
                onChange={(e) => setTemplateFile(e.target.files?.[0] ?? null)}
              />
              {templateFile ? (
                <>
                  <div className="h-10 w-10 rounded-lg bg-brand-100 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-brand-600" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">
                      {templateFile.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {(templateFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <Upload className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">
                      Click to upload file
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      XLSX, PDF, CSV, PPTX, DOCX up to 50MB
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Preview images */}
          <div className="space-y-1.5">
            <Label>Preview Images</Label>
            <p className="text-xs text-muted-foreground">
              Screenshots or demo images shown in the store.
            </p>

            {/* Existing previews */}
            {existingPreviews.length > 0 && (
              <div className="flex flex-wrap gap-3 mb-3">
                {existingPreviews.map((img, i) => (
                  <div
                    key={i}
                    className="relative h-20 w-28 rounded-lg overflow-hidden border border-border"
                  >
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <span className="text-white text-xs font-medium">
                        Current
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* New image upload */}
            <div
              onClick={() => previewInputRef.current?.click()}
              className="border-2 border-dashed rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer hover:border-brand-300 hover:bg-accent/30 transition-all duration-200"
            >
              <input
                ref={previewInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []);
                  setPreviewImages((prev) => [...prev, ...files]);
                }}
              />
              <ImageIcon className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {previewImages.length > 0
                  ? `${previewImages.length} new image${previewImages.length > 1 ? "s" : ""} selected`
                  : "Click to add preview images"}
              </p>
            </div>

            {/* New images preview */}
            {previewImages.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-2">
                {previewImages.map((img, i) => (
                  <div
                    key={i}
                    className="relative h-20 w-28 rounded-lg overflow-hidden border border-border group"
                  >
                    <Image
                      src={URL.createObjectURL(img)}
                      alt={`Preview ${i + 1}`}
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewImages((prev) =>
                          prev.filter((_, idx) => idx !== i),
                        );
                      }}
                      className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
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
                    className="gap-1 cursor-pointer hover:bg-destructive/10 transition-colors"
                    onClick={() => removeTag(tag)}
                  >
                    {tag}
                    <X className="h-3 w-3" />
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar settings ──────────────────────── */}
        <div className="space-y-4">
          {/* Status */}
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

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Featured</p>
                <p className="text-xs text-muted-foreground">
                  Show in featured section
                </p>
              </div>
              <Controller
                control={form.control}
                name="featured"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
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
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Price */}
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-foreground">Pricing</p>
            <div className="space-y-1.5">
              <Label htmlFor="priceUsd">Price (USD)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                  $
                </span>
                <Input
                  id="priceUsd"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className="pl-7"
                  {...form.register("priceUsd")}
                />
              </div>
              {form.formState.errors.priceUsd && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.priceUsd.message}
                </p>
              )}
            </div>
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
                {template ? "Updating..." : "Creating..."}
              </>
            ) : template ? (
              "Update Template"
            ) : (
              "Create Template"
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
