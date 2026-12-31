import test from "node:test";
import assert from "node:assert/strict";
import { evaluatePublicRate, publicRateKey, publicRateMode, publicRequestIp } from "./public-rate-limit-core";

test("parse only Vercel platform address; reject spoofable fallback and malformed or chained addresses", () => {
  assert.equal(publicRequestIp(new Headers({"x-forwarded-for":"192.0.2.1"})), "192.0.2.1");
  assert.equal(publicRequestIp(new Headers({"x-forwarded-for":"::ffff:192.0.2.1"})), "192.0.2.1");
  assert.equal(publicRequestIp(new Headers({"x-forwarded-for":"2001:0db8:0:0:0:0:0:1"})), "2001:db8::1");
  assert.equal(publicRequestIp(new Headers({"x-real-ip":"192.0.2.2"})), null);
  assert.equal(publicRequestIp(new Headers({"x-forwarded-for":"192.0.2.1, 192.0.2.2"})), null);
  assert.equal(publicRequestIp(new Headers({"x-forwarded-for":"foo"})), null);
});
test("HMAC key is scoped and contains no plaintext IP", () => {
  const key = publicRateKey("192.0.2.1","scan","fictional","production");
  assert.match(key,/^[a-f0-9]{64}$/);
  assert.notEqual(key, publicRateKey("192.0.2.1","aanvraag","fictional","production"));
  assert.notEqual(key, publicRateKey("192.0.2.1","scan","fictional","preview"));
  assert.notEqual(key, publicRateKey("192.0.2.2","scan","fictional","production"));
});
test("off preserves flow and makes no RPC; observe never blocks; enforce honors quota", async () => {
  let calls = 0;
  const observed:string[] = [];
  const base = { ip: "192.0.2.1", surface: "aanvraag" as const, secret:"fictional", environment:"preview", rpc: async (key:string,surface:string,max:number,seconds:number) => {
    calls++; assert.match(key,/^[a-f0-9]{64}$/); assert.equal(surface,"aanvraag"); assert.equal(max,10); assert.equal(seconds,600);
    return { data: {allowed:false,retry_after:55}, error:null };
  }, observe:(event:string)=>observed.push(event) };
  assert.deepEqual(await evaluatePublicRate({...base,mode:publicRateMode(undefined)}),{ok:true});
  assert.equal(calls,0);
  assert.deepEqual(await evaluatePublicRate({...base,mode:"observe"}),{ok:true});
  const denied=await evaluatePublicRate({...base,mode:"enforce"});
  assert.equal(denied.ok,false);
  if (!denied.ok) { assert.equal(denied.status,429); assert.equal(denied.retryAfterSec,55); }
  assert.equal(calls,2);
  assert.deepEqual(observed,["limited","limited"]);
});
test("RPC success allows, failure, missing IP, secret and malformed result fail safely only on enforce", async () => {
  const base = {mode:"enforce" as const,ip:"192.0.2.1",surface:"scan" as const,secret:"fictional",environment:"preview",observe:()=>{},rpc:async()=>({data:{allowed:true},error:null})};
  assert.deepEqual(await evaluatePublicRate(base),{ok:true});
  for (const patch of [
    {ip:null}, {secret:undefined}, {rpc:async()=>({data:null,error:"bad"})},
    {rpc:async()=>({data:{allowed:false,retry_after:NaN},error:null})},
    {rpc:async()=>{throw new Error("offline")}},
  ]) {
    const result=await evaluatePublicRate({...base,...patch});
    assert.equal(result.ok,false);
    if (!result.ok) assert.equal(result.status,503);
    assert.deepEqual(await evaluatePublicRate({...base,...patch,mode:"observe"}),{ok:true});
  }
});
