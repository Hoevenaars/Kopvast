import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Knoppen huisstijl v2. Rechte hoeken, minimaal 52px hoog.
 * - primary: kobalt vlak. Eén per scherm: altijd de actie die naar een gesprek leidt.
 * - outline: inktrand. Voor de tweede actie (werk bekijken, websitecheck).
 * - inverse: papier op kobalt of nacht.
 */
const variants = {
  primary: "bg-kv-kobalt text-kv-papier hover:bg-[#1630d6]",
  outline: "border-2 border-kv-inkt text-kv-inkt hover:bg-kv-inkt hover:text-kv-papier",
  inverse: "bg-kv-papier text-kv-kobalt hover:bg-white",
  "outline-inverse": "border-2 border-kv-papier text-kv-papier hover:bg-kv-papier hover:text-kv-kobalt",
} as const;

export type KvButtonVariant = keyof typeof variants;

export const kvButtonClass = (variant: KvButtonVariant = "primary", className?: string) =>
  cn(
    "inline-flex min-h-[52px] items-center justify-center gap-2.5 px-6 text-[1.0625rem] font-semibold transition-colors duration-200 md:min-h-[60px] md:px-7 md:text-lg",
    variants[variant],
    className
  );

export function KvButtonLink({
  href,
  variant = "primary",
  arrow = "up",
  className,
  children,
}: {
  href: string;
  variant?: KvButtonVariant;
  arrow?: "up" | "down" | "none";
  className?: string;
  children: ReactNode;
}) {
  const external = /^(mailto:|tel:|https?:)/.test(href);
  const content = (
    <>
      {children}
      {arrow === "up" ? <ArrowUpRight aria-hidden className="size-[1.1em]" strokeWidth={2.25} /> : null}
      {arrow === "down" ? <ArrowDownRight aria-hidden className="size-[1.1em]" strokeWidth={2.25} /> : null}
    </>
  );
  if (external) {
    return (
      <a href={href} className={kvButtonClass(variant, className)}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={kvButtonClass(variant, className)}>
      {content}
    </Link>
  );
}
