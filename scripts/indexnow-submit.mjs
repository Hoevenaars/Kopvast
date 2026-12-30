import { runIndexNowSubmit } from "./indexnow.mjs";

/**
 * Na een geslaagde productiedeploy IndexNow waarschuwen.
 * Fouten worden gelogd; de exitcode blijft 0 zodat build en deploy nooit blokkeren.
 */
try {
  await runIndexNowSubmit();
} catch (error) {
  console.error(`[indexnow] overgeslagen: ${error instanceof Error ? error.message : String(error)}`);
}
process.exit(0);
