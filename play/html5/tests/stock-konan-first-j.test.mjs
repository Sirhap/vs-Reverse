import {test} from "node:test";
import assert from "node:assert/strict";
import {enterKonanFirstJ,stepKonanFirstJ} from "../core/stock-konan-first-j.mjs";
const actor={id:"konan",actorSymbol:561,x:100,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
test("Konan neutral J1 does not propel; original source F163 sound, F175 end and F178 return",()=>{
 const opt={alive:true,grounded:true};
 let s=enterKonanFirstJ(actor,{attack:true},opt);assert.equal(s.frame,161);
 assert.equal(stepKonanFirstJ(s,{worldRan:false}),s);
 const frames=[];
 while(s.pose!=="idle"){
  s=stepKonanFirstJ(s,{animation:true});frames.push([s.frame,s.soundFrame,s.actionState]);
  assert.equal(s.vecX,0);assert.equal(s.x,100);
 }
 assert.deepEqual(frames.filter(f=>f[1]!==null),[[163,163,10]]);
 assert.deepEqual(frames.filter(f=>f[2]===40).map(f=>f[0]),[175,176,177]);
 assert.deepEqual(frames.at(-1),[1,null,0]);
});
test("strict original Konan identity, walk frame and earlier input; source doAction zeros walk velocity",()=>{
 const opt={alive:true,grounded:true,fromWalk:true};
 assert.equal(enterKonanFirstJ({...actor,actorSymbol:561,id:"pain"},{attack:true},opt),null);
 assert.equal(enterKonanFirstJ({...actor,actorSymbol:539},{attack:true},opt),null);
 assert.equal(enterKonanFirstJ(actor,{attack:true,left:true},opt),null);
 assert.equal(enterKonanFirstJ({...actor,pose:"walk",frame:23,vecX:10},{attack:true},opt),null);
 const s=enterKonanFirstJ({...actor,pose:"walk",frame:16,facing:-1,vecX:-10},{attack:true},opt);
 assert.equal(s.vecX,0);assert.equal(stepKonanFirstJ(s,{animation:true}).x,100);
});
