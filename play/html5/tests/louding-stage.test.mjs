import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor,stageFloorHitTest} from "../core/xianshi-stage.mjs";
import {LOUDING_MANIFEST_SHA256} from "../core/original-mode40-louding-resources.mjs";

const bytes=readFileSync(new URL("../assets/louding/stage.json",import.meta.url));
const manifest=JSON.parse(bytes),stage=manifest.geometry;
test("signed source roof has two paint planes, seven original platforms in display-list order and no front",()=>{
 assert.equal(createHash("sha256").update(bytes).digest("hex"),LOUDING_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos],
   [0,1000,600,578,1000,{x:374.1,y:115.85},{x:637.1,y:115.85}]);
 assert.deepEqual(stage.floors,[[56.3,943.134716796875,489.5],[76.3,158.9183319091797,384.5],
 [85.25,813.1171264648438,287.5],[870.45,923.0573455810547,289.5],[206.25,927.1430969238281,384.5],
 [162.25,830.0951538085938,115.5],[151.25,836.1022186279297,203.55]].map(([xFrom,xTo,y])=>({xFrom,xTo,y})));
 assert.deepEqual(manifest.absentPlanes,["front_fix","front"]);
 assert.deepEqual(manifest.layers.map(l=>[l.id,l.depth,l.y,l.width,l.height]),[["bg",1,0,800,600],["map",3,14.65,1000.0457763671875,585]]);
 for(const f of stage.floors){
  const mid=(f.xFrom+f.xTo)/2;
  assert.equal(findStageFloor(stage,mid,f.y,5),f);
  assert(!stageFloorHitTest(f,f.xFrom,f.y,5));assert(!stageFloorHitTest(f,f.xTo,f.y,5));
  assert(!stageFloorHitTest(f,mid,f.y+5,5));assert(stageFloorHitTest(f,mid,f.y+4.99,5));
 }
});
test("authored seven floors admit two actual source walk/fall/guard-drop routes without changing either wall",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","guard"]}}),
   pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<300&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s));};
 const settled=(seat,y)=>a=>a[seat].frame===1&&a[seat].y===y;
 wait(a=>settled("p1",115.5)(a)&&settled("p2",115.5)(a));
 for(const [x,y] of [[159,203.55],[132,287.5],[85,384.5],[10,578]]){
   wait(a=>a.p1.x<=x,{left:true});wait(settled("p1",y));
 }
 assert.equal(s.p1.x,10);
 wait(a=>a.p2.x>897,{right:true},{right:true});wait(settled("p2",289.5));
 for(const y of [384.5,489.5]){
  wait(a=>a.p2.frame===1018,{}, {down:true});
  wait(a=>a.p2.frame===69,{}, {down:true,jump:true});
  wait(settled("p2",y));
 }
 wait(a=>a.p1.x>405,{right:true});wait(a=>a.p1.frame===1);
 wait(a=>a.p2.x>=990,{}, {right:true});wait(settled("p2",578));assert.equal(s.p2.x,990);
});
