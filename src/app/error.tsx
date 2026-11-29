"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Zap, RefreshCw, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[var(--color-surface)] flex items-center justify-center p-6">
      <div className="text-center space-y-6 animate-fade-in max-w-md w-full">
        <div className="flex items-center justify-center gap-2.5">
          <div className="h-10 w-10 rounded-xl bg-[var(--color-brand-500)] flex items-center justify-center">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl text-[var(--color-foreground)]">
            MerrakiSolutions
          </span>
        </div>

        <div className="h-20 w-20 rounded-2xl bg-red-50 border-2 border-red-200 flex items-center justify-center mx-auto shadow-sm">
          <span className="text-3xl">⚠️</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[var(--color-foreground)]">
            Something went wrong
          </h1>
          <p className="text-[var(--color-muted-foreground)] text-sm leading-relaxed">
            An unexpected error occurred. Our team has been notified. Please try
            again or return to the dashboard.
          </p>
          {error.digest && (
            <p className="text-xs font-mono text-[var(--color-muted-foreground)] bg-[var(--color-muted)] px-3 py-1.5 rounded-lg inline-block">
              Error ID: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            onClick={reset}
            className="bg-[var(--color-brand-500)] hover:bg-[var(--color-brand-600)] text-white gap-2 w-full sm:w-auto"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href="/dashboard">
            <Button variant="outline" className="gap-2 w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
