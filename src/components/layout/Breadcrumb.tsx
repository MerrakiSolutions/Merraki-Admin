"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  templates: "Templates",
  categories: "Categories",
  blog: "Blog",
  posts: "Posts",
  authors: "Authors",
  orders: "Orders",
  newsletter: "Newsletter",
  subscribers: "Subscribers",
  campaigns: "Campaigns",
  contacts: "Contacts",
  "founder-test": "Founder's Test",
  branding: "Branding",
  logos: "Logos",
  headings: "Headings",
  "social-links": "Social Links",
  settings: "Settings",
  profile: "Profile",
  admins: "Admins",
  new: "New",
  edit: "Edit",
  questions: "Questions",
  archetypes: "Archetypes",
  jobs: "Jobs",
};

export function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  // Don't show on dashboard
  if (pathname === "/dashboard" || segments.length <= 1) return null;

  const crumbs = segments.map((seg, i) => {
    const href = "/" + segments.slice(0, i + 1).join("/");
    const isUuid = /^[0-9a-f-]{36}$/i.test(seg);
    const label = isUuid ? "Detail" : (SEGMENT_LABELS[seg] ?? seg);
    const isLast = i === segments.length - 1;
    return { href, label, isLast };
  });

  return (
    <nav className="flex items-center gap-1 text-xs text-[var(--color-muted-foreground)] mb-4 flex-wrap">
      <Link
        href="/dashboard"
        className="flex items-center gap-1 hover:text-[var(--color-foreground)] transition-colors"
      >
        <Home className="h-3 w-3" />
      </Link>
      {crumbs.map((crumb) => (
        <div key={crumb.href} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3 text-[var(--color-muted-foreground)]/50" />
          {crumb.isLast ? (
            <span className="font-medium text-[var(--color-foreground)]">
              {crumb.label}
            </span>
          ) : (
            <Link
              href={crumb.href}
              className="hover:text-[var(--color-foreground)] transition-colors"
            >
              {crumb.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}
