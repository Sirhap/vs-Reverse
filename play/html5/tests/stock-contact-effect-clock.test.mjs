import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stockContactEffectFreezeFrames as clock} from "../core/stock-hit-effect-freeze.mjs";

const source=new URL("../../../decompiled/main/scripts/net/play5d/game/bvn/",import.meta.url);
const model=readFileSync(new URL("data/EffectModel.as",source),"utf8");
const fps=Number(readFileSync(new URL("GameConfig.as",source),"utf8").match(/FPS_GAME:int\s*=\s*(\d+)/)[1]);
const frames=ms=>Math.trunc(ms*fps/1000);
function rows(kind){
 return new Map([...model.matchAll(new RegExp('add'+kind+'Effect\\((\\d+),[^,]+,\\{([\\s\\S]*?)\\}\\);','g'))]
  .map(m=>[Number(m[1]),frames(Number(m[2].match(/"freeze":\s*(\d+)/)[1]))]));
}
const hit=rows("Hit"),defense=rows("Defense");
for(const kind of ["hit","block","steel"])test(`counter ticks for original ${kind} EffectVO types 0–11`,()=>{
 assert.equal(hit.size,10);assert.equal(defense.size,9);
 const actual=[],expected=[];
 for(let hitType=0;hitType<=11;hitType++){
  actual.push(clock({kind,hitType}));
  expected.push(kind==="hit"?(hit.get(hitType)??0):kind==="block"?(defense.get(hitType)??defense.get(5)):(hitType===0?0:frames(400)));
 }
 assert.deepEqual(actual,expected);
});
test("guard uses the selected defense effect; break is the separate last effect",()=>{
 for(const [hitType,effectType,duration] of [[1,2,50],[6,3,400],[0,5,400],[10,5,400],[11,5,400]])
  assert.equal(clock({kind:"block",hitType,effectType}),frames(duration));
 assert.equal(clock({kind:"break",hitType:1,effectType:2}),frames(500));
 assert.equal(clock({kind:"counter",hitType:6}),0);
});
