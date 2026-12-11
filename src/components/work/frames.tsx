import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function BrowserFrame({
  url,
  children,
  className,
}: {
  url: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden border-2 border-kv-inkt bg-kv-papier", className)}>
      <div className="flex items-center gap-2 border-b-2 border-kv-inkt bg-kv-vlak px-3 py-2">
        <span className="size-2 bg-kv-zacht" />
        <span className="size-2 bg-kv-zacht" />
        <span className="size-2 bg-kv-zacht" />
        <span className="ml-2 flex-1 truncate bg-kv-papier px-3 py-1 font-kv-mono text-[11px] text-kv-zacht">{url}</span>
      </div>
      <div className="bg-kv-papier">{children}</div>
    </div>
  );
}

export function PhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden border-[6px] border-kv-inkt bg-kv-papier", className)}>
      <div className="flex justify-center bg-kv-inkt py-1.5">
        <span className="h-1 w-10 bg-kv-papier/30" />
      </div>
      {children}
    </div>
  );
}

export function ConceptLabel({ className }: { className?: string }) {
  return <p className={cn("kv-label text-kv-zacht", className)}>Ontwerpstudie</p>;
}
