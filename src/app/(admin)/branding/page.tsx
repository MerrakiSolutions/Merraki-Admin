"use client";

import {
  useBrandingLogos,
  useBrandingHeadings,
  useSocialLinks,
} from "@/lib/hooks/useBranding";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ImageIcon,
  Type,
  Share2,
  ChevronRight,
  CheckCircle,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { SOCIAL_PLATFORMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function BrandingPage() {
  const { data: logos, isLoading: logosLoading } = useBrandingLogos();
  const { data: headings, isLoading: headingsLoading } = useBrandingHeadings();
  const { data: links, isLoading: linksLoading } = useSocialLinks();

  const sections = [
    {
      title: "Logos",
      description: "Primary, secondary, and favicon logos",
      href: "/branding/logos",
      icon: ImageIcon,
      iconBg: "bg-brand-50",
      iconColor: "text-brand-500",
      isLoading: logosLoading,
      preview: logos ? (
        <div className="flex flex-wrap gap-3 mt-3">
          {logos.slice(0, 3).map((logo) => (
            <div
              key={logo.id}
              className={cn(
                "h-12 w-20 rounded-lg border border-border bg-muted/30 flex items-center justify-center overflow-hidden",
                !logo.isActive && "opacity-40",
              )}
            >
              <Image
                src={logo.url}
                alt={logo.altText ?? "Logo"}
                width={80}
                height={48}
                className="max-h-10 w-auto object-contain"
              />
            </div>
          ))}
          {!logos.length && (
            <p className="text-xs text-muted-foreground">
              No logos uploaded yet
            </p>
          )}
        </div>
      ) : null,
      count: logos?.length ?? 0,
      activeCount: logos?.filter((l) => l.isActive).length ?? 0,
    },
    {
      title: "Headings",
      description: "Page headings and subheadings",
      href: "/branding/headings",
      icon: Type,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-500",
      isLoading: headingsLoading,
      preview: headings ? (
        <div className="mt-3 space-y-1.5">
          {headings.slice(0, 2).map((h) => (
            <div key={h.id} className="flex items-start gap-2">
              <Badge
                variant="outline"
                className="text-xs capitalize shrink-0 mt-0.5"
              >
                {h.page}
              </Badge>
              <p className="text-xs text-foreground font-medium truncate">
                {h.heading}
              </p>
            </div>
          ))}
          {!headings.length && (
            <p className="text-xs text-muted-foreground">No headings yet</p>
          )}
        </div>
      ) : null,
      count: headings?.length ?? 0,
      activeCount: headings?.filter((h) => h.isActive).length ?? 0,
    },
    {
      title: "Social Links",
      description: "Social media profile links",
      href: "/branding/social-links",
      icon: Share2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-500",
      isLoading: linksLoading,
      preview: links ? (
        <div className="flex flex-wrap gap-2 mt-3">
          {links.slice(0, 5).map((link) => {
            const platform = SOCIAL_PLATFORMS.find(
              (p) => p.value === link.platform,
            );
            return (
              <div
                key={link.id}
                className={cn(
                  "h-7 w-7 rounded-lg flex items-center justify-center text-white text-xs font-bold",
                  !link.isActive && "opacity-40",
                )}
                style={{ backgroundColor: platform?.color ?? "#6366F1" }}
              >
                {(platform?.label ?? link.platform).slice(0, 2).toUpperCase()}
              </div>
            );
          })}
          {!links.length && (
            <p className="text-xs text-muted-foreground">No social links yet</p>
          )}
        </div>
      ) : null,
      count: links?.length ?? 0,
      activeCount: links?.filter((l) => l.isActive).length ?? 0,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Branding"
        description="Manage your brand identity across the website."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Link
              key={section.href}
              href={section.href}
              className="block group"
            >
              <div className="bg-card rounded-xl border border-border p-5 h-full transition-all duration-200 hover:shadow-warm-md hover:border-brand-200 group-hover:-translate-y-0.5">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div
                    className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center",
                      section.iconBg,
                    )}
                  >
                    <Icon className={cn("h-5 w-5", section.iconColor)} />
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-brand-500 transition-colors" />
                </div>

                {/* Title */}
                <div className="mt-3">
                  <p className="text-base font-semibold text-foreground">
                    {section.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {section.description}
                  </p>
                </div>

                {/* Stats */}
                {!section.isLoading && (
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                      <span>{section.activeCount} active</span>
                    </div>
                    {section.count > section.activeCount && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <XCircle className="h-3.5 w-3.5 text-gray-400" />
                        <span>
                          {section.count - section.activeCount} inactive
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Preview */}
                {!section.isLoading && section.preview}

                {section.isLoading && (
                  <div className="mt-3 space-y-2">
                    <div className="h-3 w-3/4 bg-muted rounded animate-pulse" />
                    <div className="h-3 w-1/2 bg-muted rounded animate-pulse" />
                  </div>
                )}

                {/* CTA */}
                <div className="mt-4 pt-4 border-t border-border">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-between text-xs text-muted-foreground group-hover:text-brand-600 h-7 px-0"
                    asChild
                  >
                    <span>
                      Manage {section.title}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </Button>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
