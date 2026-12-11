import type { ReactNode } from "react";

/** Velden voor huisstijl v2. Admin en Scout blijven `form-fields.tsx` gebruiken. */
export const fieldClass =
  "h-[60px] w-full min-w-0 border-2 border-kv-inkt bg-kv-papier px-4 text-lg text-kv-inkt outline-none placeholder:text-kv-zacht";

export const areaClass =
  "min-h-32 w-full border-2 border-kv-inkt bg-kv-papier px-4 py-3 text-lg text-kv-inkt outline-none placeholder:text-kv-zacht";

export function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-base font-semibold text-kv-inkt">
        {label}
      </label>
      {children}
    </div>
  );
}

export function StepNav({
  step,
  total,
  onBack,
  nextLabel = "Volgende",
  pending = false,
}: {
  step: number;
  total: number;
  onBack?: () => void;
  nextLabel?: string;
  pending?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      {step > 0 && onBack ? (
        <button type="button" onClick={onBack} className="text-base font-semibold text-kv-inkt underline-offset-4 hover:underline">
          Terug
        </button>
      ) : (
        <span />
      )}
      <p className="kv-label text-kv-zacht">
        Stap {step + 1} van {total}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-[52px] items-center bg-kv-kobalt px-6 text-base font-semibold text-kv-papier disabled:opacity-60"
      >
        {pending ? "Versturen…" : nextLabel}
      </button>
    </div>
  );
}
