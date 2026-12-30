import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=f=>readFileSync(new URL("../assets/stock-karin-throws/"+f,import.meta.url));
const sha=b=>createHash("sha256").update(b).digest("hex");
test("Original #425 two floor throws have separate capture/strike frames and simultaneous native PCM",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);assert.equal(sha(raw),"943741d41cb17afd0713111b417e913aa059f8522f3e54c9b3e9dca0a7f1c75d");assert.equal(m.actor,425);
 assert.deepEqual(Object.entries(m.rows).filter(([,r])=>r[2]).map(([f,r])=>[+f,r[3]]),[[531,"sh1atm"],[532,"sh1atm"],[536,"sh12atm"],[537,"sh12atm"],[551,"sh2atm"],[552,"sh2atm"],[557,"sh22atm"],[558,"sh22atm"]]);
 assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);
 for(const a of Object.values(m.audio))assert.equal(sha(read(a.path)),a.sha256);
 assert.deepEqual([535,5351,557,5571].map(f=>[m.audio[f].id,m.audio[f].count,m.audio[f].hz]),[[99,5071,22050],[61,8261,22050],[133,16871,22050],[61,8261,22050]]);
});
