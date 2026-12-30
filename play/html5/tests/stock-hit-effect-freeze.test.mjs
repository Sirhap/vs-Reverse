import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stockHitEffectFreezeFrames} from "../core/stock-hit-effect-freeze.mjs";
test("native ordinary hit freeze follows each authored EffectModel row, not a role label",()=>{
 const dir=new URL("../../../decompiled/main/scripts/net/play5d/game/bvn/",import.meta.url);
 const model=readFileSync(new URL("data/EffectModel.as",dir),"utf8");
 const fps=+readFileSync(new URL("GameConfig.as",dir),"utf8").match(/FPS_GAME:int\s*=\s*(\d+)/)[1];
 const effects=new Map([...model.matchAll(/addHitEffect\((\d+),[^,]+,\{([\s\S]*?)\}\);/g)].map(m=>[+m[1],+m[2].match(/"freeze":\s*(\d+)/)[1]]));
 assert.deepEqual([...effects.keys()].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,11]);
 for(let id=0;id<=11;id++)assert.equal(stockHitEffectFreezeFrames(id),Math.trunc((effects.get(id)??0)*fps/1000),`native hitType ${id}`);
 for(const id of [-1,12,3.5,"3",null,undefined])assert.equal(stockHitEffectFreezeFrames(id),0);
});
