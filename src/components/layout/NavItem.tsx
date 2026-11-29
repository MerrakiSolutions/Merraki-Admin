"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

import type { NavItem as NavItemType } from "./nav.config";
import { matchesNavItem } from "./nav.utils";

interface NavItemProps {
  item: NavItemType;
  pathname: string;
  onClose: () => void;
}

export function NavItem({ item, pathname, onClose }: NavItemProps) {
  const hasChildren = Boolean(item.children?.length);
  const routeActive = matchesNavItem(item, pathname);
  const [expanded, setExpanded] = useState(routeActive);

  useEffect(() => {
    if (routeActive) {
      setExpanded(true);
    }
  }, [routeActive]);

  const isExpanded = expanded || routeActive;

  if (!hasChildren) {
    const Icon = item.icon as LucideIcon | undefined;

    return (
      <Link
        href={item.href!}
        onClick={onClose}
        aria-current={routeActive ? "page" : undefined}
        className={cn(
          "flex items-center gap-3",
          "px-3 py-2.5 rounded-lg",
          "text-sm font-medium",
          "transition-all duration-150",
          routeActive
            ? "bg-brand-500/20 text-brand-300"
            : "text-white/60 hover:bg-white/5 hover:text-white",
        )}
      >
        {Icon && <Icon className={cn("h-4 w-4 shrink-0", routeActive ? "text-brand-400" : "text-white/40")} />}
        <span>{item.label}</span>
        {routeActive && (
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" />
        )}
      </Link>
    );
  }

  const Icon = item.icon as LucideIcon | undefined;

  return (
    <div>
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setExpanded((current) => !current)}
        className={cn(
          "flex items-center gap-3",
          "w-full px-3 py-2.5 rounded-lg",
          "text-sm font-medium",
          "transition-all duration-150",
          routeActive ? "text-white bg-white/5" : "text-white/60 hover:bg-white/5 hover:text-white",
        )}
      >
        {Icon && <Icon className={cn("h-4 w-4 shrink-0", routeActive ? "text-brand-400" : "text-white/40")} />}
        <span>{item.label}</span>
        <ChevronRight
          className={cn(
            "ml-auto h-3.5 w-3.5",
            "transition-transform duration-200",
            isExpanded ? "rotate-90 text-white/60" : "text-white/30",
          )}
        />
      </button>

      {isExpanded && (
        <div
          className={cn(
            "ml-7 mt-0.5",
            "space-y-0.5",
            "border-l border-white/10",
            "pl-3",
            "animate-fade-in-right",
          )}
        >
          {item.children?.map((child) => (
            <NavChild
              key={child.href ?? child.label}
              item={child}
              pathname={pathname}
              onClose={onClose}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface NavChildProps {
  item: NavItemType;
  pathname: string;
  onClose: () => void;
}

function NavChild({ item, pathname, onClose }: NavChildProps) {
  const active = matchesNavItem(item, pathname);

  if (item.children?.length) {
    return <NavItem item={item} pathname={pathname} onClose={onClose} />;
  }

  return (
    <Link
      href={item.href!}
      onClick={onClose}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center",
        "w-full px-3 py-2 rounded-md",
        "text-xs font-medium",
        "transition-all duration-150",
        active ? "text-brand-300 bg-brand-500/10" : "text-white/50 hover:text-white/80 hover:bg-white/5",
      )}
    >
      <span>{item.label}</span>
    </Link>
  );
}

