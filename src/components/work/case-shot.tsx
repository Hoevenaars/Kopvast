import Image from "next/image";
import Link from "next/link";
import { casePath, type PracticeCase } from "@/lib/site";

export function CaseShot({
  item,
  variant = "desktop",
  priority = false,
  sizes,
}: {
  item: PracticeCase;
  variant?: "desktop" | "mobile";
  priority?: boolean;
  sizes?: string;
}) {
  const mobile = variant === "mobile";
  return (
    <Image
      src={mobile ? item.images.mobile : item.images.desktop}
      alt={mobile ? item.images.altMobile : item.images.altDesktop}
      width={mobile ? 390 : 1440}
      height={mobile ? 844 : 1000}
      priority={priority}
      sizes={sizes ?? (mobile ? "390px" : "(min-width: 1024px) 50vw, 100vw")}
      className="h-auto w-full border-2 border-kv-inkt bg-kv-vlak"
    />
  );
}

export function CaseSummary({ item }: { item: PracticeCase }) {
  return (
    <Link href={casePath(item.slug)} className="group flex flex-col gap-4">
      <CaseShot item={item} />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-3xl font-extrabold tracking-[-0.02em]">{item.name}</h2>
        <span className="kv-label text-kv-zacht">{item.sector}</span>
      </div>
      <p className="text-lg leading-7 text-kv-zacht">{item.title}</p>
    </Link>
  );
}
