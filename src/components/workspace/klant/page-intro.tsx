import type { ReactNode } from "react";

export function PageIntro({
  eyebrow,
  title,
  text,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: ReactNode;
  text?: string;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="kv-label text-kv-zacht">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.03em] text-kv-inkt md:text-5xl">{title}</h1>
        {text ? <p className="mt-3 max-w-xl text-lg leading-8 text-kv-zacht">{text}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="border-t-2 border-kv-inkt p-8">
      <p className="text-lg font-semibold text-kv-inkt">{title}</p>
      <p className="mt-2 text-lg leading-7 text-kv-zacht">{text}</p>
    </div>
  );
}
