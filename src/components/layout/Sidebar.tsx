"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, LogOut } from "lucide-react";

import { cn, getInitials } from "@/lib/utils";
import { usePermission, useAuth } from "@/lib/hooks/useAuth";
import { useAuthStore } from "@/lib/stores/auth.store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { navItems } from "./nav.config";
import { filterNavItems } from "./nav.utils";
import { NavItem } from "./NavItem";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  const { isSuperAdmin } = usePermission();

  const { logout } = useAuth();

  const { user } = useAuthStore();

  const visibleNavItems = filterNavItems(navItems, isSuperAdmin);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 z-50",
          "h-full w-64 sidebar-bg",
          "flex flex-col",
          "transition-transform duration-300 ease-in-out",

          "lg:relative",
          "lg:translate-x-0",
          "lg:z-auto",

          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-white/10 shrink-0">
          <div className="h-8 w-8 rounded-lg bg-[var(--color-brand-500)] flex items-center justify-center shrink-0">
            <Zap className="h-4 w-4 text-white" />
          </div>

          <div>
            <p className="text-sm font-bold text-white leading-none">Merraki</p>

            <p className="text-xs text-white/40 mt-0.5">Admin Panel</p>
          </div>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5"
          aria-label="Main navigation"
        >
          {visibleNavItems.map((item) => (
            <NavItem
              key={item.href ?? item.label}
              item={item}
              pathname={pathname}
              onClose={onClose}
            />
          ))}
        </nav>

        {/* User */}
        <div className="shrink-0 border-t border-white/10 p-3">
          {user && (
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg mb-1">
              <Avatar className="h-7 w-7 border border-white/20 shrink-0">
                <AvatarImage src={user.avatarUrl ?? undefined} />

                <AvatarFallback className="bg-brand-700 text-white text-xs font-bold">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user.name}
                </p>

                <p className="text-xs text-white/40 truncate">{user.email}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              logout();
              onClose();
            }}
            className={cn(
              "w-full flex items-center gap-2.5",
              "px-2 py-2 rounded-lg",
              "text-white/50",
              "hover:text-white",
              "hover:bg-white/5",
              "transition-all duration-150",
              "text-sm",
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />

            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
