import test from "node:test";
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {validSignature} from "./reply-auth";
import {signReply} from "./inbox-forward";
import {classifyReply,isSuppressedAddress,nextDraft,pickSendableContact,rank,report,reserveReasonText} from "./strategy";
import {mailClosing,suggestAngle} from "./angles";

for(const [text,expected] of [
  ["Geen interesse", "decline"],["STOP graag", "stop"],["Ik wil geen mails meer", "stop"],
  ["Niet geïnteresseerd", "decline"],["Graag een voorbeeld", "example"],["Stuur een offerte", "proposal"],
  ["Ik ben afwezig", "review"],["Ja graag\n> Antwoord met ‘stop’", "proposal"],["", "review"]
]) test("Antwoord "+text,()=>assert.equal(classifyReply(text),expected));

test("Ondertekening en tijdvenster",()=>{
  const secret="z".repeat(32),ts="1797000000",now=Number(ts)*1000;
  const sig=createHmac("sha256",secret).update(ts+".test").digest("hex");
  assert.ok(validSignature(secret,ts,"test",sig,now));
  assert.ok(!validSignature(secret,ts,"test",sig,now+300001));
  assert.ok(!validSignature(secret,ts,"anders",sig,now));
  assert.ok(!validSignature("",ts,"test",sig,now));
});
test("Alleen een passend antwoordconcept",()=>{
  assert.equal(nextDraft("stop","camp"),null);
  assert.equal(nextDraft("review","ticket"),null);
  assert.match(nextDraft("example","camp")??"",/Buitengast/);
  assert.match(nextDraft("proposal","stay")??"",/vaste prijs/);
});
test("Top tien sluit blokkades, duplicaten en goede bestaande oplossingen uit",()=>{
 const rows=Array.from({length:20},(_,i)=>({id:String(i),company:"Bedrijf "+i,email:i===18?"19@test.nl":i+"@test.nl",domain:"",blocked:i===17,score:i,angle:"stay" as const,fit:i===16?"NOT_FIT":null,contacted:i===15,strong:i===14,basis:i!==13}));
 const picks=rank(rows);
 assert.equal(picks.length,10);
 assert.deepEqual(picks.slice(0,2).map(p=>p.id),["19","12"]);
});
test("Alleen open kansen tellen gewogen mee",()=>{
 const r={angle:"first",reference:"Geen",opening:"Test",positive:true,meeting:false,amount:150000,chance:40};
 const g=report(["open","lost","won"].map(stage=>({...r,stage})),"angle")[0][1];
 assert.deepEqual(g,{sent:3,positive:3,meetings:0,won:1,pipeline:60000,revenue:150000});
});
test("Tags sturen varianten",()=>{
 assert.equal(suggestAngle("Hotel #handwerk",true),"booking");
 assert.equal(suggestAngle("#social",false),"social");
 assert.equal(suggestAngle("#reviews",false),"reviews");
 assert.equal(suggestAngle("#verhuur",true),"rental");
 assert.equal(suggestAngle("#tickets",true),"ticket");
});

test("ondertekening en blokkades", () => {
  assert.ok(nextDraft("example", "camp")?.includes(mailClosing));
  assert.equal(nextDraft("example", "camp")?.includes("Hoevenaars"), false);
  assert.equal(reserveReasonText("live_paused").includes("Live-verzending staat uit"), true);
  assert.equal(reserveReasonText("limit").includes("tien"), true);
  assert.equal(pickSendableContact([
    { email: "oud@test.nl", contact_status: "DO_NOT_CONTACT", do_not_contact: true },
    { email: "nieuw@test.nl", contact_status: "CONSENTED", legal_note: "Toestemming op de beurs" },
  ])?.email, "nieuw@test.nl");
  assert.equal(isSuppressedAddress("info@geblokkeerd.nl", "geblokkeerd.nl", [{ domain: "www.geblokkeerd.nl" }]), true);
  assert.equal(isSuppressedAddress("info@open.nl", "open.nl", [{ email: "ander@open.nl" }]), false);
  const secret = "z".repeat(32);
  const signed = signReply({ id: "evt-1", sender: "jan@example.com", originalId: "re_1", text: "Graag" }, secret, 1797000000);
  assert.equal(validSignature(secret, signed.headers["x-scout-time"], signed.body, signed.headers["x-scout-signature"], 1797000000 * 1000), true);
});
