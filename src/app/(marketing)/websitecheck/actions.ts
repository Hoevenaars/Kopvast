"use server";

import { guardPublicRequest } from "@/lib/public-rate-limit";

import { after } from "next/server";
import { acquireScan } from "@/lib/acquire";
import { scanWebsite, type ScanResult } from "@/lib/scan";

export type PublicScanResult = ScanResult | { status: "rate_limited" | "temporarily_unavailable"; message: string };

export async function runScan(_previous: PublicScanResult | null, formData: FormData): Promise<PublicScanResult> {
  const gate = await guardPublicRequest("scan");
  if (!gate.ok) return { status: gate.status === 429 ? "rate_limited" : "temporarily_unavailable", message: gate.message };
  const submittedUrl = String(formData.get("url") ?? "");
  const result = await scanWebsite(submittedUrl);
  after(() =>
    acquireScan(result, submittedUrl).catch((error) => {
      console.error("[kopvast] Acquire na websitecheck mislukt", error);
    })
  );
  return result;
}
