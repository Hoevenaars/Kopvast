"use server";

import { redirect } from "next/navigation";
import { sendProspectTestMail } from "@/lib/acquisition-send";
import {
  approveConceptAction,
  confirmEvidenceAction,
  generateConceptAction,
  saveOptInAction,
} from "@/lib/acquisition/scout-v3/handle";
import { requireScoutUser } from "@/lib/scout/auth";
import { scoutPublicBase, withBase } from "@/lib/scout/base-path";

async function back(formData: FormData, message?: string) {
  const leadId = String(formData.get("leadId") ?? "");
  const base = await scoutPublicBase();
  const path = withBase(base, `/leads/${leadId}`);
  redirect(message ? `${path}?error=${encodeURIComponent(message)}` : path);
}

export async function confirmScoutEvidenceScoutAction(formData: FormData) {
  const user = await requireScoutUser();
  const result = await confirmEvidenceAction(formData, user.email);
  await back(formData, result.ok ? undefined : result.message);
}

export async function generateScoutConceptScoutAction(formData: FormData) {
  const user = await requireScoutUser();
  const result = await generateConceptAction(formData, user.email);
  await back(formData, result.ok ? undefined : result.message);
}

export async function approveScoutConceptScoutAction(formData: FormData) {
  const user = await requireScoutUser();
  const result = await approveConceptAction(formData, user.email);
  await back(formData, result.ok ? undefined : result.message);
}

export async function saveScoutOptInScoutAction(formData: FormData) {
  const user = await requireScoutUser();
  const result = await saveOptInAction(formData, user.email);
  await back(formData, result.ok ? undefined : result.message);
}

export async function sendScoutV3TestScoutAction(formData: FormData) {
  const user = await requireScoutUser();
  const result = await sendProspectTestMail({
    prospectId: String(formData.get("prospectId") ?? ""),
    mailId: String(formData.get("mailId") ?? ""),
    actorEmail: user.email,
  });
  await back(formData, result.ok ? undefined : result.message);
}
