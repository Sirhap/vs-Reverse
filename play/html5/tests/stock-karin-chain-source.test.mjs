import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=f=>readFileSync(new URL("../assets/stock-karin-chain/"+f,import.meta.url));
test("authentic Karin #425 J2/J3/J4 body, attack windows and sound files are independently pinned",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw),sha=b=>createHash("sha256").update(b).digest("hex");
 assert.equal(sha(raw),"006436d677beca5501862bd37f9e6659adb470ff8defe871c30bee944e9cf254");
 assert.equal(m.actor,425);assert.equal(m.source,"42fbba0adc86430fff9eaae7cfb021ecc99ce2aadb4c33bc2812c87bab54c088");
 assert.deepEqual(Object.entries(m.rows).filter(([,r])=>r[2]).map(([f])=>+f),[191,192,219,220,250,251]);
 assert.deepEqual(Object.keys(m.audio).map(Number),[191,217,219,248,250]);
 assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);
 for(const a of Object.values(m.audio)){const b=read(a.path);assert.equal(sha(b),a.sha256);assert.equal(b.readUInt16LE(22),1);assert.equal(b.readUInt32LE(24),a.hz);assert.equal(b.readUInt32LE(40)/2,a.count);}
 assert.deepEqual(Object.values(m.audio).map(a=>a.id),[44,58,61,99,61]);
});
