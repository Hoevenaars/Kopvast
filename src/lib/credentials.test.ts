import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "./passwords";
import { saveCredential, getCredential } from "./credentials";
import { withIsolatedStore } from "./workspace-store";

test("bewaart hashes en wist geen account bij een nieuw wachtwoord", async () => {
  await withIsolatedStore(async () => {
    const hash = await hashPassword("een-sterk-wachtwoord");
    const stored = await saveCredential("Contact@Kopvast.nl", hash);
    assert.equal(stored.ok, true);
    const row = await getCredential("contact@kopvast.nl");
    assert.ok(row);
    assert.equal(row?.failed_attempts, 0);
    assert.equal(row?.locked_until, null);
    assert.equal(await verifyPassword("een-sterk-wachtwoord", row!.password_hash), true);
  });
});
