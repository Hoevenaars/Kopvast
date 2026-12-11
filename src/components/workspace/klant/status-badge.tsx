import { cn } from "@/lib/utils";

export function StatusBadge({ label, tone = "olive" }: { label: string; tone?: "olive" | "copper" | "ink" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs",
        tone === "copper" && "bg-kv-kobalt/15 text-kv-kobalt",
        tone === "ink" && "bg-kv-inkt/10 text-kv-inkt",
        tone === "olive" && "bg-kv-vlak text-kv-zacht"
      )}
    >
      {label}
    </span>
  );
}

export function toneForStatus(status: string): "olive" | "copper" | "ink" {
  if (
    [
      "OVERDUE",
      "NOT_INVOICED",
      "nieuw",
      "NIEUW",
      "NEW",
      "lead",
      "voorbereiding",
      "PROPOSAL_NEEDED",
      "MAATWERK_REVIEW",
      "gepauzeerd",
      "missing",
      "rejected",
      "open",
      "OPEN",
      "ON_HOLD",
      "CHANGES",
      "ready_for_production",
      "changes",
      "DRAFT",
      "QUESTION",
    ].includes(status)
  ) {
    return "copper";
  }
  if (
    [
      "PAID",
      "live",
      "LIVE",
      "klaar",
      "DONE",
      "gesloten",
      "OMGEZET",
      "GEWONNEN",
      "QUALIFIED",
      "active",
      "opgeleverd",
      "ready",
      "approved",
      "ready_to_launch",
      "COMPLETED",
      "ACCEPTED",
    ].includes(status)
  ) {
    return "ink";
  }
  return "olive";
}
