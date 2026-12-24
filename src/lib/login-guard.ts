import { refreshClient } from "@/lib/refresh";
import { mutateStore, newId, nowIso } from "@/lib/workspace-store";

export const AUTH_FAILURE_LIMIT = 3;
export const AUTH_FAILURE_WINDOW_MS = 15 * 60 * 1000;
export const AUTH_LOCK_MS = 60 * 60 * 1000;
export const AUTH_PROJECT_NAME = "Kopvast";
export const AUTH_SECURITY_MAILBOX = "nhoevenaars@gmail.com";

export type AuthSurface = "admin" | "customer" | "scout" | "login" | "password_reset";
export type AuthMethod = "password" | "code" | "code_request" | "token" | "session" | "lockout";

export type AuthGuardResult = {
  ok: boolean;
  locked: boolean;
  lockedUntil: string | null;
  unavailable: boolean;
  shouldAlert: boolean;
};

export type LockoutAlert = {
  project: string;
  ip: string;
  email: string | null;
  surface: string;
  lockedAt: string;
  lockedUntil: string;
  date: string;
  time: string;
};

type GuardState = {
  now: () => number;
  ip: string | null;
  mailer: ((alert: LockoutAlert) => Promise<boolean>) | null;
  sent: LockoutAlert[];
  forceUnavailable: boolean;
  forceLocal: boolean;
};

const testState: GuardState = {
  now: () => Date.now(),
  ip: null,
  mailer: null,
  sent: [],
  forceUnavailable: false,
  forceLocal: false,
};

let localChain: Promise<unknown> = Promise.resolve();

function withLocalLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = localChain.then(fn, fn);
  localChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export function setLoginGuardTestState(patch: Partial<GuardState> | null) {
  if (!patch) {
    testState.now = () => Date.now();
    testState.ip = null;
    testState.mailer = null;
    testState.sent = [];
    testState.forceUnavailable = false;
    testState.forceLocal = false;
    return;
  }
  Object.assign(testState, patch);
}

export function loginGuardTestAlerts() {
  return testState.sent;
}

export function normalizeClientIp(value: string | null | undefined) {
  const raw = (value ?? "").trim();
  if (!raw) return "unknown";
  const first = raw.split(",")[0]?.trim() ?? "";
  const unmapped = first.replace(/^::ffff:/i, "");
  if (!unmapped) return "unknown";
  if (unmapped.length > 128) return "unknown";
  return unmapped.toLowerCase();
}

export function ipFromHeaderValues(input: {
  vercelForwardedFor?: string | null;
  realIp?: string | null;
  forwardedFor?: string | null;
}) {
  return normalizeClientIp(input.vercelForwardedFor || input.realIp || input.forwardedFor);
}

export async function resolveClientIp() {
  if (testState.ip) return normalizeClientIp(testState.ip);
  try {
    const { headers } = await import("next/headers");
    const list = await headers();
    return ipFromHeaderValues({
      vercelForwardedFor: list.get("x-vercel-forwarded-for"),
      realIp: list.get("x-real-ip"),
      forwardedFor: list.get("x-forwarded-for"),
    });
  } catch {
    return "unknown";
  }
}

export function lockoutMessage(lockedUntil: string | null) {
  const until = lockedUntil ? formatAmsterdam(lockedUntil) : null;
  if (until) {
    return `Te veel mislukte pogingen. Probeer het na ${until.time} (${until.date}) opnieuw, of gebruik een ander netwerk. Het account zelf blijft beschikbaar.`;
  }
  return "Inloggen is tijdelijk niet beschikbaar. Probeer het later opnieuw.";
}

export function formatAmsterdam(iso: string) {
  const date = new Date(iso);
  return {
    date: new Intl.DateTimeFormat("nl-NL", {
      timeZone: "Europe/Amsterdam",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date),
    time: new Intl.DateTimeFormat("nl-NL", {
      timeZone: "Europe/Amsterdam",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date),
  };
}

function unavailable(): AuthGuardResult {
  return { ok: false, locked: true, lockedUntil: null, unavailable: true, shouldAlert: false };
}

function allowed(lockedUntil: string | null = null): AuthGuardResult {
  return { ok: true, locked: false, lockedUntil, unavailable: false, shouldAlert: false };
}

function denied(lockedUntil: string | null, shouldAlert = false): AuthGuardResult {
  return { ok: false, locked: true, lockedUntil, unavailable: false, shouldAlert };
}

function persistenceMode(): "supabase" | "local" | "down" {
  if (testState.forceUnavailable) return "down";
  if (testState.forceLocal) return "local";
  if (refreshClient()) return "supabase";
  if (process.env.NODE_ENV === "production") return "down";
  return "local";
}

export async function assertAuthAllowed(ip?: string): Promise<AuthGuardResult> {
  const address = normalizeClientIp(ip ?? (await resolveClientIp()));
  const mode = persistenceMode();
  if (mode === "down") return unavailable();
  try {
    if (mode === "supabase") return await supabaseGuard("status", address);
    return await localGuard("status", { ip: address });
  } catch (error) {
    console.error("[kopvast] Loginblokkade controleren mislukt", error);
    return unavailable();
  }
}

export async function recordAuthFailure(input: {
  ip?: string;
  email?: string | null;
  surface: AuthSurface;
  method: AuthMethod;
  detail?: string;
}): Promise<AuthGuardResult> {
  const address = normalizeClientIp(input.ip ?? (await resolveClientIp()));
  const mode = persistenceMode();
  if (mode === "down") return unavailable();
  try {
    const result =
      mode === "supabase"
        ? await supabaseGuard("failure", address, input)
        : await localGuard("failure", { ip: address, ...input });
    if (result.shouldAlert && result.lockedUntil) {
      await sendLockoutAlert({
        ip: address,
        email: input.email ?? null,
        surface: input.surface,
        lockedUntil: result.lockedUntil,
      });
    }
    return result.locked ? denied(result.lockedUntil, result.shouldAlert) : { ...result, ok: true };
  } catch (error) {
    console.error("[kopvast] Mislukte login vastleggen mislukt", error);
    return unavailable();
  }
}

export async function recordAuthSuccess(input: {
  ip?: string;
  email?: string | null;
  surface: AuthSurface;
  method: AuthMethod;
  detail?: string;
}) {
  const address = normalizeClientIp(input.ip ?? (await resolveClientIp()));
  const mode = persistenceMode();
  if (mode === "down") return;
  try {
    if (mode === "supabase") await supabaseGuard("success", address, input);
    else await localGuard("success", { ip: address, ...input });
  } catch (error) {
    console.error("[kopvast] Geslaagde login vastleggen mislukt", error);
  }
}

export async function recordAuthEvent(input: {
  ip?: string;
  email?: string | null;
  surface: AuthSurface;
  method: AuthMethod;
  outcome: string;
  detail?: string;
}) {
  const address = normalizeClientIp(input.ip ?? (await resolveClientIp()));
  const mode = persistenceMode();
  if (mode === "down") return;
  try {
    if (mode === "supabase") {
      await supabaseGuard("event", address, { ...input, detail: input.outcome });
    } else {
      await localGuard("event", { ip: address, ...input, detail: input.outcome });
    }
  } catch (error) {
    console.error("[kopvast] Auth-audit vastleggen mislukt", error);
  }
}

async function supabaseGuard(
  action: "status" | "failure" | "success" | "event",
  ip: string,
  input?: { email?: string | null; surface?: string; method?: string; detail?: string }
): Promise<AuthGuardResult> {
  const supabase = refreshClient();
  if (!supabase) throw new Error("supabase unavailable");
  const { data, error } = await supabase.rpc("kopvast_auth_guard", {
    p_action: action,
    p_ip: ip,
    p_email: input?.email ?? null,
    p_surface: input?.surface ?? "login",
    p_method: input?.method ?? "password",
    p_detail: input?.detail ?? null,
  });
  if (error || !data || typeof data !== "object") {
    throw new Error(error?.message || "auth guard failed");
  }
  const row = data as {
    ok?: boolean;
    locked?: boolean;
    locked_until?: string | null;
    should_alert?: boolean;
  };
  return {
    ok: !row.locked,
    locked: Boolean(row.locked),
    lockedUntil: row.locked_until ?? null,
    unavailable: false,
    shouldAlert: Boolean(row.should_alert),
  };
}

async function localGuard(
  action: "status" | "failure" | "success" | "event",
  input: {
    ip: string;
    email?: string | null;
    surface?: string;
    method?: string;
    detail?: string;
    outcome?: string;
  }
): Promise<AuthGuardResult> {
  return withLocalLock(async () => {
    const now = testState.now();
    const nowIsoValue = new Date(now).toISOString();
    return mutateStore((store) => {
      store.authLockouts = store.authLockouts ?? [];
      store.authEvents = store.authEvents ?? [];
      const existing = store.authLockouts.find((item) => item.ip_address === input.ip);
      if (existing && Date.parse(existing.locked_until) <= now) {
        store.authLockouts = store.authLockouts.filter((item) => item.ip_address !== input.ip);
      }
      const lock = store.authLockouts.find((item) => item.ip_address === input.ip) ?? null;

      if (action === "status") {
        if (lock) return denied(lock.locked_until);
        return allowed();
      }

      if (action === "success" || action === "event") {
        store.authEvents.push({
          id: newId(),
          created_at: nowIsoValue,
          ip_address: input.ip,
          email: input.email ?? null,
          surface: input.surface ?? "login",
          method: input.method ?? "password",
          outcome: action === "success" ? "success" : input.outcome ?? input.detail ?? "event",
          detail: input.detail ?? null,
        });
        if (lock) return denied(lock.locked_until);
        return allowed();
      }

      store.authEvents.push({
        id: newId(),
        created_at: nowIsoValue,
        ip_address: input.ip,
        email: input.email ?? null,
        surface: input.surface ?? "login",
        method: input.method ?? "password",
        outcome: "failure",
        detail: input.detail ?? null,
      });

      if (lock) return denied(lock.locked_until);

      const failures = store.authEvents.filter(
        (item) =>
          item.ip_address === input.ip &&
          item.outcome === "failure" &&
          Date.parse(item.created_at) > now - AUTH_FAILURE_WINDOW_MS
      ).length;

      if (failures < AUTH_FAILURE_LIMIT) return allowed();

      const lockedUntil = new Date(now + AUTH_LOCK_MS).toISOString();
      const shouldAlert = true;
      store.authLockouts.push({
        ip_address: input.ip,
        locked_at: nowIsoValue,
        locked_until: lockedUntil,
        failure_count: failures,
        email: input.email ?? null,
        surface: input.surface ?? "login",
        alert_claimed_at: nowIsoValue,
        alert_sent_at: null,
      });
      store.authEvents.push({
        id: newId(),
        created_at: nowIsoValue,
        ip_address: input.ip,
        email: input.email ?? null,
        surface: input.surface ?? "login",
        method: "lockout",
        outcome: "lockout",
        detail: lockedUntil,
      });
      return denied(lockedUntil, shouldAlert);
    });
  });
}

async function sendLockoutAlert(input: {
  ip: string;
  email: string | null;
  surface: string;
  lockedUntil: string;
}) {
  const lockedAt = new Date(testState.now()).toISOString();
  const stamp = formatAmsterdam(lockedAt);
  const until = formatAmsterdam(input.lockedUntil);
  const alert: LockoutAlert = {
    project: AUTH_PROJECT_NAME,
    ip: input.ip,
    email: input.email,
    surface: input.surface,
    lockedAt,
    lockedUntil: input.lockedUntil,
    date: stamp.date,
    time: stamp.time,
  };

  const finish = async (sent: boolean) => {
    if (!sent) return;
    const mode = persistenceMode();
    if (mode === "supabase") {
      const supabase = refreshClient();
      await supabase?.rpc("kopvast_auth_mark_alert_sent", { p_ip: input.ip });
    } else if (mode === "local") {
      await mutateStore((store) => {
        const lock = (store.authLockouts ?? []).find((item) => item.ip_address === input.ip);
        if (lock) lock.alert_sent_at = nowIso();
      });
    }
  };

  if (testState.mailer) {
    const sent = await testState.mailer(alert);
    testState.sent.push(alert);
    await finish(sent);
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    testState.sent.push(alert);
    console.info("[kopvast] Lockoutmail overgeslagen (geen productiemail)", alert.ip, until.date, until.time);
    await finish(true);
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[kopvast] Lockoutmail niet verstuurd (geen RESEND_API_KEY)");
    return;
  }

  try {
    const { render } = await import("react-email");
    const { Resend } = await import("resend");
    const { AuthLockoutEmail } = await import("@/emails/auth-lockout");
    const { fromAddress } = await import("@/lib/email");
    const html = await render(
      AuthLockoutEmail({
        project: alert.project,
        date: stamp.date,
        time: stamp.time,
        ip: alert.ip,
        lockedUntilDate: until.date,
        lockedUntilTime: until.time,
        email: alert.email,
        surface: alert.surface,
      })
    );
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: fromAddress(),
      to: AUTH_SECURITY_MAILBOX,
      subject: `${AUTH_PROJECT_NAME}: loginbron geblokkeerd`,
      html,
      text: [
        `Project: ${alert.project}`,
        `Datum: ${stamp.date}`,
        `Tijd: ${stamp.time}`,
        `IP-adres: ${alert.ip}`,
        `Blokkade tot: ${until.date} ${until.time} (Europe/Amsterdam)`,
        alert.email ? `Getroffen adres: ${alert.email}` : null,
        `Omgeving: ${alert.surface}`,
      ]
        .filter(Boolean)
        .join("\n"),
    });
    if (error) {
      console.error("[kopvast] Lockoutmail mislukt", error.message);
      return;
    }
    await finish(true);
  } catch (error) {
    console.error("[kopvast] Lockoutmail mislukt", error);
  }
}
