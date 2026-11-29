"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useBrandingHeadings,
  useCreateHeading,
  useUpdateHeading,
  useDeleteHeading,
} from "@/lib/hooks/useBranding";
import { BrandingHeading } from "@/lib/api/branding";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Pencil, Trash2, Loader2, Type, ArrowLeft } from "lucide-react";
import { PAGE_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Link from "next/link";

const schema = z.object({
  page: z.string().min(1, "Page is required"),
  heading: z.string().min(1, "Heading is required"),
  subheading: z.string().optional(),
  isActive: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

export default function HeadingsPage() {
  const { data: headings, isLoading } = useBrandingHeadings();
  const createMutation = useCreateHeading();
  const updateMutation = useUpdateHeading();
  const deleteMutation = useDeleteHeading();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BrandingHeading | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filterPage, setFilterPage] = useState("all");

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      page: "home",
      heading: "",
      subheading: "",
      isActive: true,
    },
  });

  const openCreate = () => {
    setEditTarget(null);
    form.reset({ page: "home", heading: "", subheading: "", isActive: true });
    setDialogOpen(true);
  };

  const openEdit = (h: BrandingHeading) => {
    setEditTarget(h);
    form.reset({
      page: h.page,
      heading: h.heading,
      subheading: h.subheading ?? "",
      isActive: h.isActive,
    });
    setDialogOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    if (editTarget) {
      await updateMutation.mutateAsync({ id: editTarget.id, data: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    setDialogOpen(false);
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const filtered =
    filterPage === "all"
      ? (headings ?? [])
      : (headings ?? []).filter((h) => h.page === filterPage);

  const pageLabel = (page: string) =>
    PAGE_OPTIONS.find((p) => p.value === page)?.label ?? page;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/branding">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <PageHeader
          title="Headings"
          description="Manage page headings and subheadings across your website."
          actions={
            <Button
              onClick={openCreate}
              className="bg-brand-500 hover:bg-brand-600 text-white gap-2"
            >
              <Plus className="h-4 w-4" /> New Heading
            </Button>
          }
        />
      </div>

      {/* Page filter tabs */}
      <div className="flex flex-wrap gap-2">
        {["all", ...PAGE_OPTIONS.map((p) => p.value)].map((p) => (
          <button
            key={p}
            onClick={() => setFilterPage(p)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
              filterPage === p
                ? "bg-brand-500 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80",
            )}
          >
            {p === "all" ? "All Pages" : pageLabel(p)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-card rounded-xl border border-border p-5 space-y-2"
            >
              <div className="h-4 w-16 bg-muted rounded animate-pulse" />
              <div className="h-5 w-64 bg-muted rounded animate-pulse" />
              <div className="h-4 w-48 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : !filtered.length ? (
        <div className="rounded-xl border-2 border-dashed border-border p-12 text-center space-y-3">
          <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mx-auto">
            <Type className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">No headings yet</p>
          <p className="text-xs text-muted-foreground">
            Add headings to customise text across your website pages.
          </p>
          <Button
            onClick={openCreate}
            size="sm"
            className="bg-brand-500 hover:bg-brand-600 text-white"
          >
            <Plus className="mr-2 h-3.5 w-3.5" /> Add Heading
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((h, i) => (
            <div
              key={h.id}
              className={cn(
                "bg-card rounded-xl border p-5 transition-all duration-200 hover:shadow-warm animate-fade-in",
                h.isActive ? "border-border" : "border-border/50 opacity-60",
              )}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant="outline"
                      className="text-xs font-medium capitalize"
                    >
                      {pageLabel(h.page)}
                    </Badge>
                    {h.isActive ? (
                      <Badge
                        variant="outline"
                        className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200"
                      >
                        Active
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-xs bg-gray-50 text-gray-500 border-gray-200"
                      >
                        Inactive
                      </Badge>
                    )}
                  </div>
                  <p className="text-lg font-bold text-foreground leading-tight">
                    {h.heading}
                  </p>
                  {h.subheading && (
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {h.subheading}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => openEdit(h)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => setDeleteId(h.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="animate-scale-in sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Heading" : "New Heading"}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 py-2"
          >
            <div className="space-y-1.5">
              <Label>Page *</Label>
              <Controller
                control={form.control}
                name="page"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select page..." />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_OPTIONS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="heading">Heading *</Label>
              <Input
                id="heading"
                placeholder="e.g. Build Smarter Finances"
                {...form.register("heading")}
              />
              {form.formState.errors.heading && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.heading.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="subheading">Subheading</Label>
              <Textarea
                id="subheading"
                placeholder="e.g. Professional financial models for founders and teams."
                rows={2}
                {...form.register("subheading")}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Active</p>
                <p className="text-xs text-muted-foreground">
                  Show this heading on the website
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
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {editTarget ? "Updating..." : "Creating..."}
                  </>
                ) : editTarget ? (
                  "Update"
                ) : (
                  "Create"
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
        title="Delete heading?"
        description="This will permanently delete this heading. This cannot be undone."
      />
    </div>
  );
}
