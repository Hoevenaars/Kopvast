import { refreshClient } from "@/lib/refresh";
import { normalizeEmail } from "@/lib/product";
import { mutateStore, nowIso, readStore } from "@/lib/workspace-store";

export type CredentialRow = {
  email: string;
  password_hash: string;
  password_updated_at: string;
  failed_attempts: number;
  locked_until: string | null;
};

export async function getCredential(email: string) {
  const normalized = normalizeEmail(email);
  const supabase = refreshClient();
  if (supabase) {
    const { data } = await supabase
      .from("kopvast_credentials")
      .select("email, password_hash, password_updated_at, failed_attempts, locked_until")
      .eq("email", normalized)
      .maybeSingle();
    return (data as CredentialRow | null) ?? null;
  }
  const store = await readStore();
  return store.credentials.find((item) => item.email === normalized) ?? null;
}

export async function saveCredential(email: string, passwordHash: string) {
  const normalized = normalizeEmail(email);
  const row: CredentialRow = {
    email: normalized,
    password_hash: passwordHash,
    password_updated_at: nowIso(),
    failed_attempts: 0,
    locked_until: null,
  };
  const supabase = refreshClient();
  if (supabase) {
    const { error } = await supabase.from("kopvast_credentials").upsert(row, { onConflict: "email" });
    if (error) {
      console.error("[kopvast] Wachtwoord opslaan mislukt", error.message);
      return { ok: false as const, message: "Wachtwoord opslaan is tijdelijk niet beschikbaar." };
    }
    return { ok: true as const };
  }
  await mutateStore((store) => {
    const index = store.credentials.findIndex((item) => item.email === normalized);
    if (index >= 0) store.credentials[index] = row;
    else store.credentials.push(row);
  });
  return { ok: true as const };
}
