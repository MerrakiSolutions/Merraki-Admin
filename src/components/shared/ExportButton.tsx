import { Button } from "@/components/ui/button";
import { FileDown, Loader2 } from "lucide-react";

interface ExportButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  label?: string;
}

export function ExportButton({
  onClick,
  isLoading,
  label = "Export CSV",
}: ExportButtonProps) {
  return (
    <Button
      variant="outline"
      onClick={onClick}
      disabled={isLoading}
      className="gap-2"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <FileDown className="h-4 w-4" />
      )}
      {isLoading ? "Exporting..." : label}
    </Button>
  );
}
