import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const dir=new URL("../assets/stock-konan-air-bisha/",import.meta.url),read=name=>readFileSync(new URL(name,dir)),sha=bytes=>createHash("sha256").update(bytes).digest("hex");
test("Konan #561 native F750/F888/F897 source keeps both Type5 windows, screen nested source and original face/PCM",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);assert.equal(sha(raw),"06d0fa2c140d14cda838dfc02f3fbea8ff636d62d163c5c266d32d4c976e2688");
 for(const a of [m.atlas,m.faces.bisha,...Object.values(m.audio)])assert.equal(sha(read(a.path)),a.sha256);
 assert.equal(m.actor,561);assert.equal(m.faces.bisha.id,2);assert.equal(m.rootAffine,true);
 assert.deepEqual(Object.entries(m.audio).map(([f,a])=>[f,a.id,a.count]),[["768",163,7472],["898",476,33264],["750a",197,10939],["750b",357,30288]]);
 assert.deepEqual([750,888,897].map(f=>m.rows[f].label),["空中必杀","超必杀2","超必杀3"]);
 assert.equal(Object.keys(m.rows).length,51);
 assert.deepEqual(Object.entries(m.rows).filter(([,r])=>r.hit).map(([f,r])=>[+f,r.hitId]),[...Array.from({length:9},(_,i)=>[888+i,"cbs"]),...Array.from({length:4},(_,i)=>[899+i,"cbs"])]);
 assert.equal(m.rows[888].paint[1].at(-1),"screen");assert.deepEqual(m.rows[888].paint[1].slice(0,6),[24,469,46341/65536,46341/65536,-46341/65536,46341/65536]);
 assert.deepEqual(m.children[469].map(r=>r[0][1]),Array.from({length:10},(_,i)=>450+2*i));
 assert(Object.entries(m.rows).every(([f,r])=>Boolean(r.body)===(+f>=888)));assert.equal(m.rows[888].hit[4],-968);assert.equal(m.rows[899].hit[4],-2011);
});
