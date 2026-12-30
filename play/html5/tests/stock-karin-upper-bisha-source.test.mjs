import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=f=>readFileSync(new URL("../assets/stock-karin-upper-bisha/"+f,import.meta.url)),sha=b=>createHash("sha256").update(b).digest("hex");
test("Original #425 W+I has one root contact and independent screen-blended healing child and portrait",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);assert.equal(sha(raw),"e0d03cd52f950bdb16b8b81a1e86266eb32c5e7363530341e604c260af58a70a");
 assert.deepEqual(Object.entries(m.rows).filter(([,r])=>r[2]).map(([f,r])=>[+f,r[3]]),[[721,"sbsatm"],[722,"sbsatm"],[723,"sbsatm"]]);
 assert.deepEqual(m.blends,{"290":"screen"});assert.equal(m.children[290].length,16);assert.equal(m.children[290][15],null);
 assert(m.rows[730][0].some(q=>q[0]===290));assert(!m.rows[744][0].some(q=>q[0]===290));
 assert.deepEqual([m.faces.bisha.width,m.faces.bisha.height],[170,120]);assert.equal(sha(read(m.faces.bisha.path)),m.faces.bisha.sha256);
 assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);
 assert.deepEqual([675,721,732].map(f=>[m.audio[f].id,m.audio[f].count,m.audio[f].hz]),[[234,33979,22050],[241,17897,22050],[293,21376,22050]]);
 for(const a of Object.values(m.audio))assert.equal(sha(read(a.path)),a.sha256);
});
