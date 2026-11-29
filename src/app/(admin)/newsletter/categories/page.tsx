"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ColumnDef } from "@tanstack/react-table";
import {
  useNewsletterCategories,
  useCreateNewsletterCategory,
  useUpdateNewsletterCategory,
  useDeleteNewsletterCategory,
} from "@/lib/hooks/useNewsletter";
import { NewsletterCategory } from "@/lib/api/newsletter";
import { DataTable } from "@/components/data-table/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  Mail,
  Loader2,
} from "lucide-react";
import { formatDate, slugify } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  slug: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function NewsletterCategoriesPage() {
  const { data: categories, isLoading } = useNewsletterCategories();
  const createMutation = useCreateNewsletterCategory();
  const updateMutation = useUpdateNewsletterCategory();
  const deleteMutation = useDeleteNewsletterCategory();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<NewsletterCategory | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "" },
  });

  const openCreate = () => {
    setEditTarget(null);
    form.reset({ name: "", slug: "" });
    setDialogOpen(true);
  };

  const openEdit = (cat: NewsletterCategory) => {
    setEditTarget(cat);
    form.reset({ name: cat.name, slug: cat.slug });
    setDialogOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    const slug = values.slug || slugify(values.name);
    if (editTarget) {
      await updateMutation.mutateAsync({
        id: editTarget.id,
        data: { ...values, slug },
      });
    } else {
      await createMutation.mutateAsync({ ...values, slug });
    }
    setDialogOpen(false);
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const columns: ColumnDef<NewsletterCategory>[] = [
    {
      accessorKey: "name",
      header: "Category",
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
            <Mail className="h-4 w-4 text-amber-500" />
          </div>
          <span className="text-sm font-medium text-foreground">
            {row.original.name}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "slug",
      header: "Slug",
      cell: ({ row }) => (
        <code className="text-xs bg-muted px-2 py-0.5 rounded-md text-muted-foreground">
          {row.original.slug}
        </code>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36 animate-scale-in">
            <DropdownMenuItem onClick={() => openEdit(row.original)}>
              <Pencil className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setDeleteId(row.original.id)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <PageHeader
        title="Newsletter Categories"
        description="Segment your subscribers with categories."
        actions={
          <Button
            onClick={openCreate}
            className="bg-brand-500 hover:bg-brand-600 text-white gap-2"
          >
            <Plus className="h-4 w-4" /> New Category
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={categories ?? []}
        isLoading={isLoading}
        emptyTitle="No categories yet"
        emptyDescription="Create categories to let subscribers choose their interests."
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="animate-scale-in sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Category" : "New Category"}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 py-2"
          >
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input
                placeholder="e.g. Weekly Finance Tips"
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Slug (auto-generated if empty)</Label>
              <Input
                placeholder="e.g. weekly-finance-tips"
                {...form.register("slug")}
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
        title="Delete category?"
        description="Subscribers in this category will remain but lose this tag. This cannot be undone."
      />
    </div>
  );
}
