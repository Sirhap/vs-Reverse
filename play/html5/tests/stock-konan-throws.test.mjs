import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {stockJAllowsCatch} from "../core/stock-j-action.mjs";
const read=name=>readFileSync(new URL("../assets/stock-konan-throws/"+name,import.meta.url));
const sha=data=>createHash("sha256").update(data).digest("hex");
test("Konan #561 throws preserve the signed source cels, bodies and all four marker windows",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);
 assert.equal(sha(raw),"7707b8ae0b9748e5d1c1f2fb8f0c5ce042b5a9193afd2296860f0473249bc294");
 assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);
 assert.equal(m.actor,561);assert.deepEqual(m.outer,[47078,0,0,47078,-8,-312]);
 assert.deepEqual([m.rows[556].label,m.rows[575].label],["摔1","摔2"]);
 assert.deepEqual(m.audio,{});assert.equal(Object.keys(m.rows).length,30);
 const captures=[61734,0,0,106859,162,-1312],hit={557:captures,562:[137378,0,0,106859,172,-1312],576:captures,582:[72712,0,0,181040,-212,-2008]};
 for(const [f,r] of Object.entries(m.rows)){
  assert.deepEqual(r.body,[28581,0,0,121791,-331,-1043]);assert(r.paint.length);
  assert.deepEqual(r.hit,hit[f]??hit[f-1]??null);
 }
});
test("allowCatch uses body-edge distance, target state and facing before a direction attack",()=>{
 const check=(gap,dy,state=0,facing=1)=>stockJAllowsCatch({y:570,facing},{attackerBody:{x:320,y:520,width:22,height:50},
  targetBody:{x:342+gap,y:520,width:21,height:50},targetY:570+dy,targetActionState:state});
 assert(check(1.999,.999));assert(!check(2,0));assert(!check(0,1));assert(!check(0,0,21));assert(!check(0,0,0,-1));
});
