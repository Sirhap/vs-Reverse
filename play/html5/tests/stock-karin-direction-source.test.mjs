import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const sha=b=>createHash("sha256").update(b).digest("hex");
test("Karin #425 three rooted directional packs keep native hit marker identities and transparent dash",()=>{
 const cases=[
 ["down-j","591fe30b0d84fe7840b99c671c792e5632875919e2c8c81a193159bc27d408f1",{kj1atm:[308,309,313,314]}],
 ["up-j","ac9012af7368a5989277d46044a8300b8be78ad364f968af2a5df5ba0f6fe4b7",{kj21atm:[344,345,346],kj22atm:[352,353],kj2atm:[362,363,364]}],
 ["down-u","09a8a7ffbc370d5c5daaf9a2a321362118ba8ec1225b59bc3b16c62e16bf44ad",{zh2atm:[456,457,458]}]];
 for(const [group,pin,labels] of cases){
  const read=f=>readFileSync(new URL("../assets/stock-karin-"+group+"/"+f,import.meta.url));
  const raw=read("manifest.json"),m=JSON.parse(raw);assert.equal(sha(raw),pin);assert.equal(m.actor,425);
  assert.deepEqual(Object.entries(m.rows).filter(([,r])=>r[2]).map(([f,r])=>[+f,r[3]]),Object.entries(labels).flatMap(([k,fs])=>fs.map(f=>[f,k])));
  if(group==="down-j")for(let f=298;f<=301;f++){assert.deepEqual(m.rows[f][0],[]);assert(m.rows[f][1]);assert.equal(m.rows[f][2],null);}
  assert.equal(sha(read(m.atlas.path)),m.atlas.sha256);
  for(const a of Object.values(m.audio))assert.equal(sha(read(a.path)),a.sha256);
 }
});
