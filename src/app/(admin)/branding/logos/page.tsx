"use client";

import { useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useBrandingLogos,
  useCreateLogo,
  useUpdateLogo,
  useDeleteLogo,
} from "@/lib/hooks/useBranding";
import { BrandingLogo } from "@/lib/api/branding";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Upload,
  Pencil,
  Trash2,
  Loader2,
  ImageIcon,
  ArrowLeft,
} from "lucide-react";
import { LOGO_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

const schema = z.object({
  type: z.enum(["primary", "secondary", "favicon"]),
  altText: z.string().optional(),
  isActive: z.boolean().default(true),
});
type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export default function LogosPage() {
  const { data: logos, isLoading } = useBrandingLogos();
  const createMutation = useCreateLogo();
  const updateMutation = useUpdateLogo();
  const deleteMutation = useDeleteLogo();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BrandingLogo | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormInput, any, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: "primary", altText: "", isActive: true },
  });

  const openCreate = () => {
    setEditTarget(null);
    setImageFile(null);
    setImagePreview(null);
    form.reset({ type: "primary", altText: "", isActive: true });
    setDialogOpen(true);
  };

  const openEdit = (logo: BrandingLogo) => {
    setEditTarget(logo);
    setImageFile(null);
    setImagePreview(logo.url);
    form.reset({
      type: logo.type,
      altText: logo.altText ?? "",
      isActive: logo.isActive,
    });
    setDialogOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    const formData = new FormData();
    formData.append("type", values.type);
    if (values.altText) formData.append("altText", values.altText);
    formData.append("isActive", String(values.isActive));
    if (imageFile) formData.append("image", imageFile);

    if (editTarget) {
      await updateMutation.mutateAsync({ id: editTarget.id, formData });
    } else {
      if (!imageFile) return;
      await createMutation.mutateAsync(formData);
    }
    setDialogOpen(false);
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const typeConfig: Record<string, { label: string; color: string }> = {
    primary: {
      label: "Primary",
      color: "bg-brand-50 text-brand-700 border-brand-200",
    },
    secondary: {
      label: "Secondary",
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
    favicon: {
      label: "Favicon",
      color: "bg-purple-50 text-purple-700 border-purple-200",
    },
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/branding">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title="Logos"
          description="Manage your brand logos and favicon."
          actions={
            <Button
              onClick={openCreate}
              className="bg-brand-500 hover:bg-brand-600 text-white gap-2"
            >
              <Plus className="h-4 w-4" /> Upload Logo
            </Button>
          }
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-card rounded-xl border border-border p-5 space-y-3"
            >
              <div className="h-32 w-full bg-muted rounded-lg animate-pulse" />
              <div className="h-4 w-24 bg-muted rounded animate-pulse" />
              <div className="h-4 w-16 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : !logos?.length ? (
        <div className="rounded-xl border-2 border-dashed border-border p-16 flex flex-col items-center gap-4 text-center">
          <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center">
            <ImageIcon className="h-7 w-7 text-muted-foreground" />
          </div>
          <div>
            <p className="text-base font-semibold text-foreground">
              No logos uploaded yet
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Upload your primary logo, secondary logo, and favicon.
            </p>
          </div>
          <Button
            onClick={openCreate}
            className="bg-brand-500 hover:bg-brand-600 text-white gap-2"
          >
            <Plus className="h-4 w-4" /> Upload First Logo
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {logos.map((logo) => {
            const tc = typeConfig[logo.type];
            return (
              <div
                key={logo.id}
                className={cn(
                  "bg-card rounded-xl border p-5 space-y-4 transition-all duration-200 hover:shadow-warm-md animate-fade-in",
                  logo.isActive
                    ? "border-border"
                    : "border-border/50 opacity-60",
                )}
              >
                {/* Preview */}
                <div className="h-32 w-full rounded-lg bg-muted/50 border border-border flex items-center justify-center overflow-hidden">
                  <Image
                    src={logo.url}
                    alt={logo.altText ?? "Logo"}
                    width={200}
                    height={128}
                    className="max-h-28 w-auto object-contain"
                  />
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1.5">
                    <Badge
                      variant="outline"
                      className={`text-xs font-semibold ${tc.color}`}
                    >
                      {tc.label}
                    </Badge>
                    {logo.altText && (
                      <p className="text-xs text-muted-foreground">
                        {logo.altText}
                      </p>
                    )}
                    <div className="flex items-center gap-1.5">
                      <div
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          logo.isActive ? "bg-emerald-500" : "bg-gray-300",
                        )}
                      />
                      <span className="text-xs text-muted-foreground">
                        {logo.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(logo)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(logo.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Logo dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="animate-scale-in sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Logo" : "Upload Logo"}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 py-2"
          >
            {/* Image upload */}
            <div className="space-y-2">
              <Label>
                Logo File{" "}
                {!editTarget && <span className="text-destructive">*</span>}
              </Label>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp,image/svg+xml,image/x-icon"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setImageFile(file);
                    setImagePreview(URL.createObjectURL(file));
                  }
                }}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed rounded-xl p-4 flex flex-col items-center gap-2 cursor-pointer transition-all duration-200",
                  imagePreview
                    ? "border-brand-300 bg-brand-50"
                    : "border-border hover:border-brand-300 hover:bg-accent/30",
                )}
              >
                {imagePreview ? (
                  <div className="h-20 flex items-center justify-center">
                    <Image
                      src={imagePreview}
                      alt="Preview"
                      width={120}
                      height={80}
                      className="max-h-20 w-auto object-contain"
                    />
                  </div>
                ) : (
                  <>
                    <Upload className="h-6 w-6 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground text-center">
                      Click to upload logo
                      <br />
                      <span className="text-xs">PNG, SVG, ICO, WebP, JPEG</span>
                    </p>
                  </>
                )}
              </div>
              {imagePreview && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs text-muted-foreground"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change file
                </Button>
              )}
            </div>

            {/* Type */}
            <div className="space-y-1.5">
              <Label>Logo Type</Label>
              <Controller
                control={form.control}
                name="type"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LOGO_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Alt text */}
            <div className="space-y-1.5">
              <Label htmlFor="altText">Alt Text</Label>
              <Input
                id="altText"
                placeholder="e.g. MerrakiSolutions Logo"
                {...form.register("altText")}
              />
            </div>

            {/* Active toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Active</p>
                <p className="text-xs text-muted-foreground">
                  Show this logo on the website
                </p>
              </div>
              <Controller
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-brand-500 hover:bg-brand-600 text-white"
                disabled={isSubmitting || (!editTarget && !imageFile)}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editTarget ? "Updating..." : "Uploading..."}
                  </>
                ) : editTarget ? (
                  "Update"
                ) : (
                  "Upload"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
        isLoading={deleteMutation.isPending}
        title="Delete logo?"
        description="This will permanently remove this logo. This cannot be undone."
      />
    </div>
  );
}
