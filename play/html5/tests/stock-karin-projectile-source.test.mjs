import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=f=>readFileSync(new URL("../assets/stock-karin-projectiles/"+f,import.meta.url)),sha=b=>createHash("sha256").update(b).digest("hex");
test("Karin #425 fires exact three #169 shots and one distinct #68, with signed loop/hit art and audio",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);assert.equal(sha(raw),"6aed238309b4d631649ad36fc735aa4d7786f343225a722db031441190f9ca03");
 assert.equal(m.actor,425);assert.deepEqual([404,407,410,499].map(f=>Object.entries(m.rows[f][4])),[
 [["zh1atm",[169,[65536,0,0,65536,792,-1001]]]], [["zh1atm",[169,[65536,0,0,65536,792,-901]]]],
 [["zh11atm",[169,[65536,0,0,65536,792,-1101]]]], [["zh3atm",[68,[65536,0,0,65536,732,-1251]]]]]);
 assert.deepEqual([m.projectiles[169].loop,m.projectiles[169].hit,m.projectiles[68].loop,m.projectiles[68].hit],[5,6,3,4]);
 assert.deepEqual(m.projectiles[169].markers[1],[21898,0,0,59498,-451,499]);assert.deepEqual(m.shotMarker,{symbol:152,shape:151,bounds:[0,1319,0,810]});
 assert.deepEqual(m.projectiles[167].rows[12],[]);assert.deepEqual(m.projectiles[68].rows[4],[]);
 assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);
 for(const a of Object.values(m.audio))assert.equal(sha(read(a.path)),a.sha256);
 assert.deepEqual([m.audio[16906].id,m.audio[16906].hz,m.audio[16906].count],[168,11025,11520]);
});
