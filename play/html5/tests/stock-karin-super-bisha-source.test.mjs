import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=f=>readFileSync(new URL("../assets/stock-karin-super-bisha/"+f,import.meta.url)),sha=b=>createHash("sha256").update(b).digest("hex");
test("Original Karin #425 super has distinct two-stage portrait, target checkers, original effects and simultaneous cues",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);assert.equal(sha(raw),"ea91313c9b1a461116fcdd82d6f9814f3fef86c741ac435898267ef60b4be4f6");
 assert.deepEqual(m.rows[866][4].zzz,[309,[65536,0,0,65536,1394,-174]]);
 assert.deepEqual(m.rows[897][4].zzz2,[377,[65536,0,0,65536,-40,-196]]);
 assert.equal(m.attacker.symbol,309);assert.equal(m.attacker2.symbol,377);assert.equal(m.attacker.blend,"lighten");
 const markers=m.attacker2.marks;
 assert.deepEqual(Object.entries(markers).filter(([,r])=>Object.keys(r).length).map(([f,r])=>[+f,Object.keys(r)[0]]),[[1,"hitmc"],[2,"hitmc"],[3,"hitmc"],[4,"hitmc"],[5,"cbs2atm"],[6,"cbs2atm"],[25,"cbsatm"],[26,"cbsatm"],[27,"cbsatm"]]);
 assert.deepEqual(markers[2].hitmc,[43516,0,0,75167,-966,-535]);assert.deepEqual(markers[25].cbsatm,[65536,0,0,65536,-1079,-425]);
 assert.deepEqual(m.attacker2.blends,{"375":"lighten"});assert.deepEqual(m.attacker2.stopChild,{"375":25});
 assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);assert.equal(sha(read(m.faces.bisha.path)),m.faces.bisha.sha256);
 assert.deepEqual([814,866,897,8971,37724].map(f=>[m.audio[f].id,m.audio[f].count,m.audio[f].hz]),[[308,38017,22050],[231,15866,22050],[133,16871,22050],[241,17897,22050],[376,32576,22050]]);
 for(const a of Object.values(m.audio))assert.equal(sha(read(a.path)),a.sha256);
});

// The host can append a later detached assist receipt after candidate settling.
// It must replace the current hurt hit, not manufacture a stage-two route.
test("Karin super first confirmation loses its current hurt id only to a real later hurt",async()=>{
 const {ground}=await import("../core/stock-training-karin.mjs");
 const first=Object.freeze({kind:"hit",target:"p1",id:"cbs1",detachedSymbol:309});
 const actor=Object.freeze({karinSuperHurtId:"cbs1",karinSuperHold:63}),pair=Object.freeze({p1:actor,contacts:Object.freeze([first])});
 assert.equal(ground.reconcileExternalContacts(pair),pair);
 const guarded={...pair,contacts:[first,{kind:"block",target:"p1",id:"f7"}]};
 assert.equal(ground.reconcileExternalContacts(guarded),guarded);
 const replaced={...pair,contacts:[first,{kind:"hit",target:"p1",id:"f7"}]};
 assert.deepEqual(ground.reconcileExternalContacts(replaced).p1,{karinSuperHurtId:null,karinSuperHold:null});
 assert.equal(pair.p1,actor);
});
