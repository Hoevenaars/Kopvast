"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { sendProspectTestMail } from "@/lib/acquisition-send";
import {
  approveConceptAction,
  confirmEvidenceAction,
  generateConceptAction,
  saveOptInAction,
} from "@/lib/acquisition/scout-v3/handle";
import { workspaceRoutes } from "@/lib/product";

async function actorEmail() {
  const session = await requireSession("admin");
  if (!session?.email) redirect(`${workspaceRoutes.login}?next=${workspaceRoutes.adminAcquisition}`);
  return session.email;
}

function back(formData: FormData, message?: string) {
  const prospectId = String(formData.get("prospectId") ?? "");
  const path = `${workspaceRoutes.adminAcquisition}/${prospectId}`;
  revalidatePath(path);
  redirect(message ? `${path}?mailError=${encodeURIComponent(message)}` : path);
}

export async function confirmScoutEvidenceAction(formData: FormData) {
  const result = await confirmEvidenceAction(formData, await actorEmail());
  back(formData, result.ok ? undefined : result.message);
}

export async function generateScoutConceptAction(formData: FormData) {
  const result = await generateConceptAction(formData, await actorEmail());
  back(formData, result.ok ? undefined : result.message);
}

export async function approveScoutConceptAction(formData: FormData) {
  const result = await approveConceptAction(formData, await actorEmail());
  back(formData, result.ok ? undefined : result.message);
}

export async function saveScoutOptInAction(formData: FormData) {
  const result = await saveOptInAction(formData, await actorEmail());
  back(formData, result.ok ? undefined : result.message);
}

export async function sendScoutV3TestAction(formData: FormData) {
  const actor = await actorEmail();
  const result = await sendProspectTestMail({
    prospectId: String(formData.get("prospectId") ?? ""),
    mailId: String(formData.get("mailId") ?? ""),
    actorEmail: actor,
  });
  back(formData, result.ok ? undefined : result.message);
}
