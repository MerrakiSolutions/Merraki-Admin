"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ColumnDef } from "@tanstack/react-table";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api/auth";
import { AdminUser } from "@/types/auth";
import { AdminActivityDrawer } from "@/components/settings/AdminActivityDrawer";
import { DataTable } from "@/components/data-table/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  UserPlus,
  MoreHorizontal,
  Activity,
  Trash2,
  Loader2,
  ShieldAlert,
  CheckCircle,
  XCircle,
  Send,
} from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth.store";
import {
  getApiError,
  getInitials,
  formatDate,
  formatRelative,
} from "@/lib/utils";
import { toast } from "sonner";
import { usePermission } from "@/lib/hooks/useAuth";
import { useRouter } from "next/navigation";

const inviteSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
});
type InviteForm = z.infer<typeof inviteSchema>;

export default function AdminsPage() {
  const router = useRouter();
  const { user: currentUser } = useAuthStore();
  const { isSuperAdmin } = usePermission();
  const qc = useQueryClient();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activityAdmin, setActivityAdmin] = useState<AdminUser | null>(null);
  const [search, setSearch] = useState("");

  // Redirect non-superadmins
  if (!isSuperAdmin) {
    router.replace("/settings/profile");
    return null;
  }

  const { data, isLoading } = useQuery({
    queryKey: ["admins", search],
    queryFn: async () => {
      const { data } = await authApi.getAdmins({
        page: 1,
        limit: 50,
        search: search || undefined,
      });
      return data.data;
    },
  });

  const inviteMutation = useMutation({
    mutationFn: (data: InviteForm) => authApi.inviteAdmin(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admins"] });
      setInviteOpen(false);
      inviteForm.reset();
      toast.success("Invite sent successfully.");
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      authApi.updateAdmin(id, { isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admins"] });
      toast.success("Admin updated.");
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => authApi.deleteAdmin(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admins"] });
      toast.success("Admin removed.");
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const inviteForm = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { name: "", email: "" },
  });

  const columns: ColumnDef<AdminUser>[] = [
    {
      accessorKey: "name",
      header: "Admin",
      cell: ({ row }) => {
        const admin = row.original;
        const isCurrentUser = admin.id === currentUser?.id;
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border border-border shrink-0">
              <AvatarImage src={admin.avatarUrl ?? undefined} />
              <AvatarFallback className="bg-brand-100 text-brand-700 text-xs font-bold">
                {getInitials(admin.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-medium text-foreground truncate">
                  {admin.name}
                </p>
                {isCurrentUser && (
                  <Badge
                    variant="outline"
                    className="text-xs bg-brand-50 text-brand-600 border-brand-200"
                  >
                    You
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {admin.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => <StatusBadge status={row.original.role} />,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        const admin = row.original;
        const isCurrentUser = admin.id === currentUser?.id;
        return (
          <div className="flex items-center gap-2">
            {admin.isActive ? (
              <div className="flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span className="text-xs font-medium text-emerald-600">
                  Active
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <XCircle className="h-4 w-4 text-gray-400" />
                <span className="text-xs font-medium text-gray-500">
                  Inactive
                </span>
              </div>
            )}
            {!isCurrentUser && admin.role !== "superadmin" && (
              <Switch
                checked={admin.isActive}
                onCheckedChange={(v) =>
                  toggleActiveMutation.mutate({ id: admin.id, isActive: v })
                }
                disabled={toggleActiveMutation.isPending}
                className="scale-75"
              />
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "lastLoginAt",
      header: "Last Login",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.lastLoginAt
            ? formatRelative(row.original.lastLoginAt)
            : "Never"}
        </span>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Joined",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const admin = row.original;
        const isCurrentUser = admin.id === currentUser?.id;
        const isSuperAdminUser = admin.role === "superadmin";

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 animate-scale-in">
              <DropdownMenuItem onClick={() => setActivityAdmin(admin)}>
                <Activity className="mr-2 h-4 w-4" />
                View Activity
              </DropdownMenuItem>
              {!isCurrentUser && !isSuperAdminUser && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setDeleteId(admin.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove Admin
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  // Separate active + inactive
  const activeAdmins = data?.filter((a) => a.isActive) ?? [];
  const inactiveAdmins = data?.filter((a) => !a.isActive) ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Team Admins"
        description="Manage who has access to the admin panel."
        actions={
          <Button
            onClick={() => setInviteOpen(true)}
            className="bg-brand-500 hover:bg-brand-600 text-white gap-2"
          >
            <UserPlus className="h-4 w-4" />
            Invite Admin
          </Button>
        }
      />

      {/* Security notice */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
        <ShieldAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
        <div className="text-sm text-amber-800">
          <p className="font-medium">Superadmin access</p>
          <p className="text-xs text-amber-700 mt-0.5">
            Only superadmins can invite, deactivate, or remove admins. New
            admins receive an invite email to set their password.
          </p>
        </div>
      </div>

      {/* Search */}
      <Input
        placeholder="Search admins by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      {/* Stats */}
      {data && (
        <div className="flex flex-wrap gap-3">
          {[
            {
              label: "Total",
              value: data.length,
              color: "bg-gray-100 text-gray-700",
            },
            {
              label: "Active",
              value: activeAdmins.length,
              color: "bg-emerald-100 text-emerald-700",
            },
            {
              label: "Inactive",
              value: inactiveAdmins.length,
              color: "bg-gray-100 text-gray-500",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${stat.color}`}
            >
              <span>{stat.label}:</span>
              <span className="font-bold">{stat.value}</span>
            </div>
          ))}
        </div>
      )}

      <DataTable
        columns={columns}
        data={data ?? []}
        isLoading={isLoading}
        emptyTitle="No admins found"
        emptyDescription="Invite team members to give them admin access."
      />

      {/* Invite dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="animate-scale-in sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-brand-500" />
              Invite New Admin
            </DialogTitle>
            <DialogDescription>
              They'll receive an email to set their password and activate their
              account. The link expires in 48 hours.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={inviteForm.handleSubmit((data) =>
              inviteMutation.mutate(data),
            )}
            className="space-y-4 py-2"
          >
            <div className="space-y-1.5">
              <Label htmlFor="invite-name">Full Name *</Label>
              <Input
                id="invite-name"
                placeholder="e.g. Jane Smith"
                {...inviteForm.register("name")}
              />
              {inviteForm.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {inviteForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="invite-email">Email Address *</Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="jane@merrakisolutions.com"
                {...inviteForm.register("email")}
              />
              {inviteForm.formState.errors.email && (
                <p className="text-xs text-destructive">
                  {inviteForm.formState.errors.email.message}
                </p>
              )}
            </div>

            {/* What happens next */}
            <div className="bg-muted/50 rounded-xl p-3 space-y-1.5">
              <p className="text-xs font-semibold text-foreground">
                What happens next:
              </p>
              {[
                "An invite email is sent to the address above",
                "They click the link and set their password",
                "Their account is activated — they can log in",
              ].map((step, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-xs text-muted-foreground"
                >
                  <span className="h-4 w-4 rounded-full bg-brand-100 text-brand-600 text-xs flex items-center justify-center shrink-0 font-semibold mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </div>
              ))}
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setInviteOpen(false);
                  inviteForm.reset();
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-brand-500 hover:bg-brand-600 text-white gap-2"
                disabled={inviteMutation.isPending}
              >
                {inviteMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Invite
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
        isLoading={deleteMutation.isPending}
        title="Remove admin?"
        description="This will permanently delete this admin account. They will no longer be able to log in. This cannot be undone."
      />

      {/* Activity drawer */}
      <AdminActivityDrawer
        admin={activityAdmin}
        onClose={() => setActivityAdmin(null)}
      />
    </div>
  );
}
