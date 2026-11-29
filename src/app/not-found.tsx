"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Zap, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--color-surface)] flex items-center justify-center p-6">
      <div className="text-center space-y-6 animate-fade-in max-w-md w-full">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="h-10 w-10 rounded-xl bg-[var(--color-brand-500)] flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl text-[var(--color-foreground)]">
            MerrakiSolutions
          </span>
        </div>

        {/* 404 graphic */}
        <div className="relative">
          <p className="text-[160px] font-black text-[var(--color-muted)] leading-none select-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-20 w-20 rounded-2xl bg-[var(--color-brand-50)] border-2 border-[var(--color-brand-200)] flex items-center justify-center shadow-warm-md">
              <Search className="h-10 w-10 text-[var(--color-brand-400)]" />
            </div>
          </div>
        </div>

        {/* Text */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[var(--color-foreground)]">
            Page not found
          </h1>
          <p className="text-[var(--color-muted-foreground)] text-sm leading-relaxed">
            The page you're looking for doesn't exist or has been moved. Let's
            get you back on track.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/dashboard">
            <Button className="bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white gap-2 w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
