"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { usePermission } from "@/lib/hooks/useAuth";
import { cn } from "@/lib/utils";
import { User, Lock, Users, Activity } from "lucide-react";

const navItems = [
  {
    label: "My Profile",
    href: "/settings/profile",
    icon: User,
    superAdminOnly: false,
  },
  {
    label: "Admins",
    href: "/settings/admins",
    icon: Users,
    superAdminOnly: true,
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isSuperAdmin } = usePermission();

  const visible = navItems.filter(
    (item) => !item.superAdminOnly || isSuperAdmin,
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Tab nav */}
      <div className="flex gap-1 border-b border-border">
        {visible.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all duration-150 -mb-px",
                active
                  ? "border-brand-500 text-brand-600"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-border",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </div>

      {children}
    </div>
  );
}
