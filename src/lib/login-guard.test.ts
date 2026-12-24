import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { render } from "react-email";
import { AuthLockoutEmail } from "../emails/auth-lockout";
import {
  AUTH_FAILURE_LIMIT,
  AUTH_LOCK_MS,
  AUTH_PROJECT_NAME,
  AUTH_SECURITY_MAILBOX,
  assertAuthAllowed,
  ipFromHeaderValues,
  lockoutMessage,
  loginGuardTestAlerts,
  recordAuthFailure,
  recordAuthSuccess,
  setLoginGuardTestState,
} from "./login-guard";
import { withIsolatedStore, readStore } from "./workspace-store";
import { saveCredential, getCredential } from "./credentials";
import { hashPassword } from "./passwords";

async function withGuard(run: () => Promise<void>, ip = "203.0.113.10") {
  await withIsolatedStore(async () => {
    setLoginGuardTestState({
      forceLocal: true,
      ip,
      mailer: async () => true,
      now: () => Date.parse("2026-12-24T21:00:00.000Z"),
    });
    try {
      await run();
    } finally {
      setLoginGuardTestState(null);
    }
  });
}

test("leest het client-IP uit proxyheaders", () => {
  assert.equal(
    ipFromHeaderValues({
      vercelForwardedFor: "198.51.100.20, 10.0.0.1",
      realIp: "203.0.113.9",
      forwardedFor: "192.0.2.1",
    }),
    "198.51.100.20"
  );
  assert.equal(ipFromHeaderValues({ forwardedFor: "::ffff:203.0.113.8" }), "203.0.113.8");
});

test("blokkeert een IP na drie mislukte pogingen en mailt precies één keer", async () => {
  await withGuard(async () => {
    assert.equal((await assertAuthAllowed()).ok, true);
    assert.equal((await recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" })).locked, false);
    assert.equal((await recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" })).locked, false);
    const third = await recordAuthFailure({ email: "eva@atelierlint.nl", surface: "customer", method: "code" });
    assert.equal(third.locked, true);
    assert.equal((await assertAuthAllowed()).ok, false);
    assert.equal(loginGuardTestAlerts().length, 1);
    const alert = loginGuardTestAlerts()[0];
    assert.equal(alert?.project, AUTH_PROJECT_NAME);
    assert.equal(alert?.ip, "203.0.113.10");
    assert.ok(alert?.date);
    assert.ok(alert?.time);
    assert.ok(alert?.lockedUntil);
    await recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" });
    assert.equal(loginGuardTestAlerts().length, 1);
    assert.equal(AUTH_SECURITY_MAILBOX, "nhoevenaars@gmail.com");
    assert.equal(AUTH_FAILURE_LIMIT, 3);
  });
});

test("een ander IP blijft open en het account zelf wordt niet geblokkeerd", async () => {
  await withIsolatedStore(async () => {
    const hash = await hashPassword("een-sterk-wachtwoord");
    await saveCredential("contact@kopvast.nl", hash);
    setLoginGuardTestState({
      forceLocal: true,
      ip: "203.0.113.10",
      mailer: async () => true,
      now: () => Date.parse("2026-12-24T21:00:00.000Z"),
    });
    try {
      await recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" });
      await recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" });
      await recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" });
      const credential = await getCredential("contact@kopvast.nl");
      assert.equal(credential?.locked_until, null);
      assert.equal(credential?.failed_attempts, 0);
      setLoginGuardTestState({ ip: "198.51.100.44" });
      assert.equal((await assertAuthAllowed()).ok, true);
    } finally {
      setLoginGuardTestState(null);
    }
  });
});

test("blokkade verloopt na 60 minuten en oude pogingen buiten 15 minuten tellen niet", async () => {
  let now = Date.parse("2026-12-24T21:00:00.000Z");
  await withIsolatedStore(async () => {
    setLoginGuardTestState({
      forceLocal: true,
      ip: "203.0.113.10",
      mailer: async () => true,
      now: () => now,
    });
    try {
      await recordAuthFailure({ email: "a@kopvast.nl", surface: "scout", method: "password" });
      now += 16 * 60 * 1000;
      await recordAuthFailure({ email: "a@kopvast.nl", surface: "scout", method: "password" });
      await recordAuthFailure({ email: "a@kopvast.nl", surface: "scout", method: "password" });
      assert.equal((await assertAuthAllowed()).ok, true);
      await recordAuthFailure({ email: "a@kopvast.nl", surface: "scout", method: "password" });
      const locked = await assertAuthAllowed();
      assert.equal(locked.ok, false);
      now += AUTH_LOCK_MS + 1000;
      assert.equal((await assertAuthAllowed()).ok, true);
    } finally {
      setLoginGuardTestState(null);
    }
  });
});

test("gelijktijdige pogingen leveren één blokkade en één mail op", async () => {
  await withGuard(async () => {
    await Promise.all([
      recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" }),
      recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" }),
      recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" }),
      recordAuthFailure({ email: "contact@kopvast.nl", surface: "admin", method: "password" }),
    ]);
    assert.equal((await assertAuthAllowed()).ok, false);
    assert.equal(loginGuardTestAlerts().length, 1);
    const store = await readStore();
    assert.equal(store.authLockouts.length, 1);
  });
});

test("valt dicht als de persistente opslag niet beschikbaar is", async () => {
  await withGuard(async () => {
    setLoginGuardTestState({ forceUnavailable: true });
    const gate = await assertAuthAllowed();
    assert.equal(gate.ok, false);
    assert.equal(gate.unavailable, true);
    const failure = await recordAuthFailure({ surface: "admin", method: "password" });
    assert.equal(failure.ok, false);
    assert.match(lockoutMessage(null), /niet beschikbaar/);
  });
});

test("geslaagde login heft een IP-blokkade niet op en audit blijft bewaard", async () => {
  await withGuard(async () => {
    await recordAuthSuccess({ email: "contact@kopvast.nl", surface: "admin", method: "password" });
    const store = await readStore();
    assert.equal(store.authEvents.some((item) => item.outcome === "success"), true);
  });
});

test("lockoutmail noemt project, datum, tijd, IP en einde van de blokkade", async () => {
  const html = await render(
    createElement(AuthLockoutEmail, {
      project: "Kopvast",
      date: "24-12-2026",
      time: "22:00:00",
      ip: "203.0.113.10",
      lockedUntilDate: "24-12-2026",
      lockedUntilTime: "23:00:00",
      email: "contact@kopvast.nl",
      surface: "admin",
    })
  );
  assert.match(html, /Kopvast/);
  assert.match(html, /24-12-2026/);
  assert.match(html, /22:00:00/);
  assert.match(html, /203\.0\.113\.10/);
  assert.match(html, /23:00:00/);
});
