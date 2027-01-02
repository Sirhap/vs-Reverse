import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=name=>readFileSync(new URL("../assets/stock-konan-bisha/"+name,import.meta.url));
const sha=data=>createHash("sha256").update(data).digest("hex");
test("Konan #561 normal I preserves original painted frames, moving marker, cut-in and both PCM sources",()=>{
 const raw=read("manifest.json"),m=JSON.parse(raw);
 assert.equal(sha(raw),"01a7c24869fae47a9cca720ae605bdb886919c76ea08608e766c24b26acdfdd8");
 for(const file of [m.atlas,m.faces.bisha,...Object.values(m.audio)])assert.equal(sha(read(file.path)),file.sha256);
 assert.equal(m.actor,561);assert.equal(m.rows[599].label,"必杀");
 assert.deepEqual([m.faces.bisha.id,m.audio[617].id,m.audio[619].id],[3,197,357]);
 assert.equal(Object.keys(m.rows).length,51);
 for(let f=599;f<=649;f++){
  assert.equal(!!m.rows[f].body,f===599||f>=616);
  assert.equal(!!m.rows[f].hit,f>=616&&f<=635);
 }
 assert.deepEqual(m.rows[616].hit,[80824,0,0,307800,426,-3446]);
 assert.deepEqual(m.rows[635].hit,[115790,0,0,339792,6260,-3843]);
});
