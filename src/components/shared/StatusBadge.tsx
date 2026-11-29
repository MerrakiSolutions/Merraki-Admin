import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusConfig: Record<string, { label: string; className: string }> = {
  published: {
    label: "Published",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  draft: {
    label: "Draft",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  archived: {
    label: "Archived",
    className: "bg-gray-50 text-gray-600 border-gray-200",
  },
  paid: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  failed: {
    label: "Failed",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  refunded: {
    label: "Refunded",
    className: "bg-purple-50 text-purple-700 border-purple-200",
  },
  new: { label: "New", className: "bg-blue-50 text-blue-700 border-blue-200" },
  read: {
    label: "Read",
    className: "bg-gray-50 text-gray-600 border-gray-200",
  },
  replied: {
    label: "Replied",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  sent: {
    label: "Sent",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  sending: {
    label: "Sending",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  active: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  inactive: {
    label: "Inactive",
    className: "bg-gray-50 text-gray-600 border-gray-200",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  unconfirmed: {
    label: "Unconfirmed",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  superadmin: {
    label: "Superadmin",
    className: "bg-brand-50 text-brand-700 border-brand-200",
  },
  admin: {
    label: "Admin",
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "bg-gray-50 text-gray-600 border-gray-200",
  };

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium capitalize text-xs",
        config.className,
        className,
      )}
    >
      {config.label}
    </Badge>
  );
}
