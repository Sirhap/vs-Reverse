import test from "node:test";
import assert from "node:assert/strict";
import { isTrainingCandidateEntry } from "../core/stock-training-candidate-lane.mjs";
import * as karinTrainingProfile from "../core/stock-training-karin.mjs";

const { ground } = karinTrainingProfile;
test("an ID and a profile never stand in for a signed candidate entry", () => {
  assert.equal(isTrainingCandidateEntry({ ...karinTrainingProfile, id: "karin" }), false);
  assert.equal(isTrainingCandidateEntry(null), false);
});
test("a signed lane must not fall through a claimed miss to generic contact", () => {
  const a = {id:"karin", active:"karin-ground", frame:302, karinGround:{group:"down-j", frame:302}};
  const b = {id:"ichigo", hp:1000, frame:1, cachedBodyFrame:1};
  const entry = {karinDirections:{"down-j":{}}}, noBody = () => null;
  // No authenticated action clock or shape. Claim this path, with no hit.
  assert.equal(ground.contact(entry,a,b,40,noBody), null);
  assert.equal(ground.contact(entry,a,b,12,noBody), undefined);
  assert.equal(ground.contact(entry,{...a,active:"move"},b,40,noBody), undefined);
  assert.equal(ground.contact(entry,a,{...b,hitGap:1},40,noBody), undefined);
});
test("paused projectile contact defers, a live empty tick is claimed without fabricating a hit", () => {
  const entry = {karinProjectiles:{}}, owner = {karinShots:[]};
  const noBody = () => { throw Error("empty shot list must not query geometry"); };
  assert.equal(ground.projectileContact(entry,owner,{}, {mode:40,animation:false},noBody), undefined);
  const result = ground.projectileContact(entry,owner,{}, {mode:40,animation:true},noBody);
  assert.equal(result.hit, undefined);
  assert.deepEqual(result.state.karinShots, []);
  assert(Object.isFrozen(result.state.karinShots));
});

test("only training polls the chain input, and only with the actual installed chain", () => {
  const chain={}, input={attack:true}, entry={karinChain:chain};
  assert.deepEqual(ground.chainOptions(entry,input,12),{input:{},chainPack:null});
  assert.deepEqual(ground.chainOptions({},input,40),{input:{},chainPack:undefined});
  const training=ground.chainOptions(entry,input,40);
  assert.equal(training.input,input);assert.equal(training.chainPack,chain);
});

test("a standalone role import and a host-first import both cold-start", async () => {
  const {execFileSync}=await import("node:child_process");
  for (const name of ["stock-training-karin","stock-training-candidate-lane"]) {
    const spec=new URL("../core/"+name+".mjs",import.meta.url).href;
    execFileSync(process.execPath,["--input-type=module","-e","await import("+JSON.stringify(spec)+")"]);
  }
});
