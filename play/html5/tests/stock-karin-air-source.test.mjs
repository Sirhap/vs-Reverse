import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=f=>readFileSync(new URL("../assets/stock-karin-air/"+f,import.meta.url)),sha=b=>createHash("sha256").update(b).digest("hex");
test("Karin native air J four windows and distinct air U #68 signed source",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);
 assert.equal(sha(raw),"1e1d65dba1d082f07678dbb1fdee2d4d01b6c4d8b3c02b7fcb59bad05a7cc01e");
 assert.equal(m.actor,425);assert.equal(m.source,"42fbba0adc86430fff9eaae7cfb021ecc99ce2aadb4c33bc2812c87bab54c088");
 assert.deepEqual(Object.keys(m.rows).filter(f=>m.rows[f][3]).map(Number),[92,93,96,97,100,101,104,105]);
 for(const [f,h,y] of [[92,37664,-355],[96,36839,-325],[100,39259,-405],[104,36839,-345]])for(const frame of [f,f+1]){assert.equal(m.rows[frame][3],"tkatm");assert.deepEqual(m.rows[frame][2],[32923,0,0,h,115,y]);}
 assert.equal(m.rows[114],undefined);assert.equal(m.rows[151],undefined);assert.equal(m.noAirBisha,true);
 assert.deepEqual(m.rows[132][4],{tzatm:[68,[65536,0,0,65536,632,-651]]});
 assert.deepEqual([m.projectiles[68].loop,m.projectiles[68].hit,m.projectiles[68].count],[3,4,8]);
 assert.deepEqual(m.projectiles[68].rows[4],[]);
 assert.deepEqual(Object.keys(m.audio).map(Number),[92,96,100,104,129,130]);
 for(const f of [92,96,100,104])assert.deepEqual([m.audio[f].id,m.audio[f].hz,m.audio[f].count],[44,44100,8064]);
 assert.deepEqual([m.audio[129].id,m.audio[129].count,m.audio[130].id,m.audio[130].count],[58,9744,61,8261]);
 assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);for(const a of Object.values(m.audio))assert.equal(sha(read(a.path)),a.sha256);
});
