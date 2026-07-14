import { cn } from "@/lib/utils";

export function Loader({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-10", className)}>
      <div
        className="darpan-spinner h-8 w-8 rounded-full border-[3px] border-border border-t-primary"
        role="status"
        aria-label={label ?? "Loading"}
      />
      {label ? <p className="text-sm text-muted-foreground">{label}</p> : null}
    </div>
  );
}
