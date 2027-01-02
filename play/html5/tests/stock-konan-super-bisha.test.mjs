import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
const dir=new URL("../assets/stock-konan-super-bisha/",import.meta.url),read=n=>readFileSync(new URL(n,dir)),sha=b=>createHash("sha256").update(b).digest("hex");
test("Konan #561 super prefix pins its original marker frames and shared source PCM",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);
 assert.equal(sha(raw),"cb19957f84bc77dc49fdc6c97e6a2abb26ecd1e4d283a73d9a22624007fa6117");assert.equal(m.actor,561);assert.equal(m.rows[787].label,"超必杀");assert.equal(Object.keys(m.rows).length,101);
 assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);assert.deepEqual([m.atlas.width,m.atlas.height],[202,3893]);
 assert.deepEqual(Object.entries(m.rows).filter(([,r])=>r.hit).map(([f])=>+f),Array.from({length:57},(_,i)=>826+i));
 for(const [lo,hi,mat] of [[826,829,[80824,0,0,220094,-285,-816]],[830,832,[143700,0,0,325452,-297,-836]],[833,882,[214884,0,0,348316,-547,-57]]])for(let f=lo;f<=hi;f++){assert.deepEqual(m.rows[f].hit,mat);assert.equal(m.rows[f].hitId,"cbs1");}
 for(let f=787;f<=887;f++)assert.deepEqual(m.rows[f].body,f<826?null:[34310,0,0,84736,-330,-1039]);
 assert.deepEqual(Object.entries(m.audio).map(([f,r])=>[+f,r.id,r.count]),[[796,410,16699],[824,357,30288],[887,197,10939]]);
 for(const a of Object.values(m.audio)){const b=read(a.path);assert.equal(sha(b),a.sha256);assert.equal(b.readUInt32LE(24),22050);assert.equal(b.length,44+a.count*2);}
});
