import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=f=>readFileSync(new URL("../assets/stock-karin-neutral-bisha/"+f,import.meta.url)),sha=b=>createHash("sha256").update(b).digest("hex");
test("Original #425 neutral I source detached #230 exact marker, color matrix, blend and portrait",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);assert.equal(sha(raw),"b0c2e20272e490d12d0965cbceccfdc3b25d4f2060a6cd95db0df60bd32420e0");
 assert.deepEqual(m.rows[627][4].zzz,[230,[65536,0,0,65536,1394,-174]]);
 assert.deepEqual(m.attacker.marks,{"3":[91352,0,0,139972,-899,-865],"4":[91352,0,0,139972,-899,-865],"5":[91352,0,0,139972,-899,-865]});
 assert.equal(m.attacker.blend,"lighten");assert.equal(m.attacker.filter.length,20);assert.deepEqual(m.attacker.markerBounds,[0,1319,0,810]);assert.deepEqual(m.attacker.rows[7],[]);
 assert.equal(sha(read(m.faces.bisha.path)),m.faces.bisha.sha256);assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);
 assert.deepEqual([583,627].map(f=>[m.audio[f].id,m.audio[f].count,m.audio[f].hz]),[[214,31805,22050],[231,15866,22050]]);
 for(const a of Object.values(m.audio))assert.equal(sha(read(a.path)),a.sha256);
});
