"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  useContact,
  useUpdateContactStatus,
  useDeleteContact,
} from "@/lib/hooks/useContacts";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { Mail, Phone, Calendar, Trash2, User } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { useState } from "react";

interface ContactDrawerProps {
  contactId: string | null;
  onClose: () => void;
}

export function ContactDrawer({ contactId, onClose }: ContactDrawerProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: contact, isLoading } = useContact(contactId ?? "");
  const updateStatus = useUpdateContactStatus();
  const deleteMutation = useDeleteContact();

  const handleDelete = async () => {
    if (!contactId) return;
    await deleteMutation.mutateAsync(contactId);
    setDeleteOpen(false);
    onClose();
  };

  return (
    <>
      <Sheet open={!!contactId} onOpenChange={(open) => !open && onClose()}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader className="pb-4 border-b border-border">
            <SheetTitle>Contact Message</SheetTitle>
          </SheetHeader>

          {isLoading ? (
            <div className="space-y-4 pt-6">
              <Skeleton className="h-5 w-32 shimmer-bg" />
              <Skeleton className="h-4 w-48 shimmer-bg" />
              <Skeleton className="h-32 w-full shimmer-bg" />
              <Skeleton className="h-9 w-full shimmer-bg" />
            </div>
          ) : contact ? (
            <div className="space-y-6 pt-6">
              {/* Sender info */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                    <User className="h-5 w-5 text-brand-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {contact.name}
                    </p>
                    <StatusBadge status={contact.status} />
                  </div>
                </div>

                <div className="space-y-2 pl-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-brand-600 hover:text-brand-700 transition-colors"
                    >
                      {contact.email}
                    </a>
                  </div>
                  {contact.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <a
                        href={`tel:${contact.phone}`}
                        className="hover:text-foreground transition-colors"
                      >
                        {contact.phone}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>{formatDateTime(contact.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Message
                </p>
                <div className="bg-muted/50 rounded-xl p-4">
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {contact.message}
                  </p>
                </div>
              </div>

              {/* Reply button */}
              <a
                href={`mailto:${contact.email}?subject=Re: Your message to MerrakiSolutions`}
              >
                <Button className="w-full bg-brand-500 hover:bg-brand-600 text-white gap-2">
                  <Mail className="h-4 w-4" />
                  Reply via Email
                </Button>
              </a>

              {/* Status update */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Update Status
                </p>
                <Select
                  value={contact.status}
                  onValueChange={(v) =>
                    updateStatus.mutate({
                      id: contact.id,
                      status: v as any,
                    })
                  }
                  disabled={updateStatus.isPending}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="read">Read</SelectItem>
                    <SelectItem value="replied">Replied</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Danger zone */}
              <div className="pt-2 border-t border-border">
                <Button
                  variant="outline"
                  className="w-full text-destructive border-destructive/30 hover:bg-destructive/5 gap-2"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Contact
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground pt-6 text-center">
              Contact not found.
            </p>
          )}
        </SheetContent>
      </Sheet>

      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        title="Delete contact?"
        description="This will permanently delete this contact message. This cannot be undone."
      />
    </>
  );
}
