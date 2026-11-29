"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ColumnDef } from "@tanstack/react-table";
import {
  useBlogAuthors,
  useCreateAuthor,
  useUpdateAuthor,
  useDeleteAuthor,
} from "@/lib/hooks/useBlog";
import { BlogAuthor } from "@/lib/api/blog";
import { DataTable } from "@/components/data-table/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Loader2,
  Upload,
} from "lucide-react";
import { formatDate, getInitials } from "@/lib/utils";
import Image from "next/image";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  bio: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function BlogAuthorsPage() {
  const { data: authors, isLoading } = useBlogAuthors();
  const createMutation = useCreateAuthor();
  const deleteMutation = useDeleteAuthor();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const updateMutation = useUpdateAuthor(editId ?? "");

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", bio: "" },
  });

  const openCreate = () => {
    setEditId(null);
    setAvatarFile(null);
    setAvatarPreview(null);
    form.reset({ name: "", bio: "" });
    setDialogOpen(true);
  };

  const openEdit = (author: BlogAuthor) => {
    setEditId(author.id);
    setAvatarFile(null);
    setAvatarPreview(author.avatarUrl);
    form.reset({ name: author.name, bio: author.bio ?? "" });
    setDialogOpen(true);
  };

  const onSubmit = async (values: FormValues) => {
    const formData = new FormData();
    formData.append("name", values.name);
    if (values.bio) formData.append("bio", values.bio);
    if (avatarFile) formData.append("avatar", avatarFile);

    if (editId) {
      await updateMutation.mutateAsync(formData);
    } else {
      await createMutation.mutateAsync(formData);
    }
    setDialogOpen(false);
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const columns: ColumnDef<BlogAuthor>[] = [
    {
      accessorKey: "name",
      header: "Author",
      cell: ({ row }) => {
        const a = row.original;
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border border-border">
              <AvatarImage src={a.avatarUrl ?? undefined} />
              <AvatarFallback className="bg-brand-100 text-brand-700 text-xs font-semibold">
                {getInitials(a.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-foreground">{a.name}</p>
              {a.bio && (
                <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                  {a.bio}
                </p>
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Added",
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
        title="Blog Authors"
        description="Manage the authors who write your blog posts."
        actions={
          <Button
            onClick={openCreate}
            className="bg-brand-500 hover:bg-brand-600 text-white gap-2"
          >
            <Plus className="h-4 w-4" /> New Author
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={authors ?? []}
        isLoading={isLoading}
        emptyTitle="No authors yet"
        emptyDescription="Add authors to assign them to blog posts."
      />

      {/* Author dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="animate-scale-in sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Author" : "New Author"}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 py-2"
          >
            {/* Avatar upload */}
            <div className="flex flex-col items-center gap-3">
              <input
                ref={avatarInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAvatarFile(file);
                    setAvatarPreview(URL.createObjectURL(file));
                  }
                }}
              />
              <div
                onClick={() => avatarInputRef.current?.click()}
                className="relative cursor-pointer group"
              >
                <Avatar className="h-20 w-20 border-2 border-border">
                  <AvatarImage src={avatarPreview ?? undefined} />
                  <AvatarFallback className="bg-brand-100 text-brand-700 text-lg font-semibold">
                    {form.watch("name") ? getInitials(form.watch("name")) : "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Upload className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Click avatar to upload photo
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="author-name">Name *</Label>
              <Input
                id="author-name"
                placeholder="e.g. Jane Smith"
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="author-bio">Bio</Label>
              <Textarea
                id="author-bio"
                placeholder="Short bio..."
                rows={3}
                {...form.register("bio")}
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
                    {editId ? "Updating..." : "Creating..."}
                  </>
                ) : editId ? (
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
        title="Delete author?"
        description="Posts by this author will become unassigned. This cannot be undone."
      />
    </div>
  );
}
