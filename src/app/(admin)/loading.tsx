import { Loader2 } from "lucide-react";

export default function AdminLoading() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3 animate-fade-in">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--color-brand-500)]" />
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Loading...
        </p>
      </div>
    </div>
  );
}
