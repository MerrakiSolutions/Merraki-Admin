"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 animate-fade-in">
      <div className="h-16 w-16 rounded-2xl bg-red-50 border-2 border-red-200 flex items-center justify-center">
        <span className="text-2xl">⚠️</span>
      </div>

      <div className="text-center space-y-2 max-w-sm">
        <h2 className="text-lg font-bold text-[var(--color-foreground)]">
          Something went wrong
        </h2>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          {error.message || "An unexpected error occurred on this page."}
        </p>
      </div>

      <div className="flex gap-3">
        <Button
          onClick={reset}
          className="bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
        <Link href="/dashboard">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
