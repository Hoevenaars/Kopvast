import { formatEuro, invoiceStatuses, paymentStatusForProject, type InvoiceRow, type RecurringRow } from "@/lib/invoices";
import { labelFor } from "@/lib/product";

export function ProjectPayment({
  invoices,
  recurring,
  projectId,
}: {
  invoices: InvoiceRow[];
  recurring: RecurringRow[];
  projectId: string;
}) {
  const plan = recurring.find((item) => item.project_id === projectId);
  if (plan) {
    return (
      <p className="mt-1 text-xs text-kv-zacht">
        Recurring: {plan.active ? "actief" : "inactief"} · {formatEuro(plan.monthly_amount)} / mnd
      </p>
    );
  }
  const status = paymentStatusForProject(invoices, projectId);
  if (!status) return <p className="mt-1 text-xs text-kv-zacht">Betaalstatus: nog niet voorbereid</p>;
  return <p className="mt-1 text-xs text-kv-zacht">Betaalstatus: {labelFor(invoiceStatuses, status)}</p>;
}
