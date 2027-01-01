"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { bootMeasurement } from "@/lib/attribution-client";

export function SiteMeasurement() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    bootMeasurement();
  }, [pathname, searchParams]);

  return null;
}
