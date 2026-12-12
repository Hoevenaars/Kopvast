import test from "node:test";
import assert from "node:assert/strict";
import { angles, angleKeys, copyIssues, mailClosing, matchingAngle, personalReminder, stopLine, suggestAngle } from "./angles";
import { buildPersonalApproachLetter, replacePersonalOpening } from "./outreach-policy";
import { followUpPlainText } from "./follow-up-copy";
import { assertUniqueAcquisitionCopy } from "../../emails/acquisition-outreach-copy";

for (const angle of angleKeys) {
  test(angles[angle].label, () => {
    const letter = buildPersonalApproachLetter({ companyName: "De Brink", angle, greeting: "Hoi Kim," });
    const text = followUpPlainText(letter.body);
    assertUniqueAcquisitionCopy(text);
    assert.equal(matchingAngle(text), angle);
    assert.deepEqual(copyIssues(letter.subject, text), []);
    const reminder = personalReminder(text, "Hoi Kim,");
    assert.ok(reminder?.includes(angles[angle].follow));
    for (const mail of [text, reminder!]) {
      assert.equal(mail.split("?").length, 2);
      assert.ok(mail.includes(stopLine));
      assert.ok(mail.includes(mailClosing));
      assert.equal(mail.includes("Hoevenaars"), false);
      assert.doesNotMatch(mail, /€|https?:|korting|Scherp denken|gratis|!/i);
    }
    assert.ok(replacePersonalOpening(text, letter.opening, "Nieuw.").includes("Hoi Kim,\n\nNieuw."));
  });
}

test("Selectie vraagt meer dan alleen een locatie", () => {
  assert.equal(suggestAngle("Hotel Nijmegen", true), "site");
  assert.equal(suggestAngle("Hotel Nijmegen Vierdaagse", true), "stay");
  assert.equal(suggestAngle("4Daagsecamping", false), "camp");
  assert.equal(suggestAngle("Café 4-daagse", true), "event");
  assert.equal(suggestAngle("Vierdaagse cursus", false), "first");
  assert.equal(suggestAngle("Avondvierdaagse", true), "site");
  assert.equal(suggestAngle("Timmerbedrijf", false), "quote");
});

test("Geen website of vertrouwelijke notities veronderstellen", () => {
  const mail = buildPersonalApproachLetter({ websitePresence: "NO_WEBSITE", signal: "interne notitie", domain: "hotelvierdaagse.nl" });
  assert.doesNotMatch(mail.subject + mail.body, /interne notitie|geen website|hotelvierdaagse/i);
  assert.equal(matchingAngle(mail.body), "first");
});

test("Controle op misleidend onderwerp, invulvelden, claim en verkorte link", () => {
  assert.equal(copyIssues("Re: [naam]", "Je verliest omzet. bit.ly/test").length, 4);
  assert.equal(copyIssues("Nieuws\nBcc: test", "Hallo").length, 1);
});

test("ondertekening blijft Groet, Nick, Kopvast", () => {
  const letter = buildPersonalApproachLetter({
    companyName: "De Brink",
    angle: "site",
    signatureName: "Nick Hoevenaars",
    signatureTagline: "iets anders",
  });
  assert.ok(letter.body.includes(mailClosing));
  assert.equal(letter.body.includes("Hoevenaars"), false);
  assert.equal(letter.body.includes("iets anders"), false);
});

test("Een eigen slotvraag leidt niet tot de oude verkoopknoppen", () => {
  const draft = buildPersonalApproachLetter({ angle: "camp" });
  const changed = draft.body.replace(angles.camp.question, "Interesse?");
  const reminder = personalReminder(changed, "Hoi Kim,");
  assert.ok(reminder?.includes(stopLine));
  assert.doesNotMatch(reminder!, /voorstel|€|http/);
  assert.match(replacePersonalOpening(followUpPlainText(changed), "", "Nieuwe opening."), /^KOPVAST\n\nGoedendag,\n\nNieuwe opening\./);
});
