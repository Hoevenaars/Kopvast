import { createHmac, timingSafeEqual } from "node:crypto";
export function validSignature(secret:string, timestamp:string, raw:string, sig:string, now=Date.now()) {
  if(secret.length<32 || !/^\d{10}$/.test(timestamp) || Math.abs(now-Number(timestamp)*1000)>300000 || !/^[a-f0-9]{64}$/.test(sig)) return false;
  return timingSafeEqual(createHmac("sha256",secret).update(timestamp+"."+raw).digest(),Buffer.from(sig,"hex"));
}
