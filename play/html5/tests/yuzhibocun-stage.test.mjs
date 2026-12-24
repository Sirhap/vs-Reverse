import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor,stageFloorHitTest} from "../core/xianshi-stage.mjs";
import {YUZHIBOCUN_MANIFEST_SHA256} from "../core/original-mode40-yuzhibocun-resources.mjs";

const raw=readFileSync(new URL("../assets/yuzhibocun/stage.json",import.meta.url));
const manifest=JSON.parse(raw),stage=manifest.geometry;
test("source Yuzhibocun has five exact ordered roof platforms and no foreground",()=>{
 assert.equal(createHash("sha256").update(raw).digest("hex"),YUZHIBOCUN_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos],
  [0,1000,600,570,1000,{x:454.1,y:569.85},{x:717.1,y:569.85}]);
 assert.deepEqual(stage.floors,[[1.6,759.1508117675781,418],[766.75,1006.1832885742188,485],[743.75,944.1967010498047,391],
  [756.75,1001.2438659667969,253.95],[1.25,609.8284912109375,253.95]].map(([xFrom,xTo,y])=>({xFrom,xTo,y})));
 assert.deepEqual(manifest.absentPlanes,["front_fix","front"]);
 assert.deepEqual(manifest.layers.map(l=>[l.id,l.depth,l.y,l.width,l.height]),[["bg",1,0,800,600],["map",3,251.6,1000.0457763671875,349]]);
 assert.equal(createHash("sha256").update(readFileSync(new URL("../assets/liuhunjie/village.mp3",import.meta.url))).digest("hex"),manifest.music.sha256);
 for(const f of stage.floors){
  const x=(f.xFrom+f.xTo)/2;assert.equal(findStageFloor(stage,x,f.y,5),f);
  assert(!stageFloorHitTest(f,f.xFrom,f.y,5));assert(!stageFloorHitTest(f,f.xTo,f.y,5));assert(!stageFloorHitTest(f,x,f.y+5,5));
 }
});
test("natural K follows both source rooftops, distinct ledge endings and down-jump gaps",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","guard"]}}),
   pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<300&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s),JSON.stringify([s.p1.x,s.p1.y,s.p1.frame,s.p2.x,s.p2.y,s.p2.frame]));};
 const idle=(seat,y)=>a=>a[seat].frame===1&&a[seat].y===y;
 const jump=(seat,from,to,double=false)=>{
  const p1=seat==="p1"?{jump:true}:{},p2=seat==="p2"?{jump:true}:{};
  wait(a=>a[seat].y<from-10,p1,p2);
  if(double)wait(a=>a[seat].move.evidence.event==="air-launch",p1,p2);
  wait(idle(seat,to));
 };
 const drop=(seat,to)=>{
  const p1=seat==="p1"?{down:true,jump:true}:{},p2=seat==="p2"?{down:true,jump:true}:{};
  wait(a=>a[seat].frame===69,p1,p2);
  wait(idle(seat,to));
 };
 wait(a=>idle("p1",570)(a)&&idle("p2",570)(a));
 wait(a=>a.p1.x<=10,{left:true});wait(a=>idle("p1",570)(a)&&a.p1.x===10);
 jump("p1",570,418,true);jump("p1",418,253.95,true);
 wait(a=>a.p1.x>610,{right:true});wait(idle("p1",418));drop("p1",570);
 wait(a=>a.p2.x>815,{}, {right:true});wait(idle("p2",570));
 jump("p2",570,485);jump("p2",485,391);jump("p2",391,253.95,true);
 wait(a=>a.p2.x>=990,{}, {right:true});wait(a=>idle("p2",253.95)(a)&&a.p2.x===990);
 wait(a=>a.p2.frame===1018,{}, {down:true});drop("p2",485);
 wait(a=>a.p2.frame===1018,{}, {down:true});drop("p2",570);
});
