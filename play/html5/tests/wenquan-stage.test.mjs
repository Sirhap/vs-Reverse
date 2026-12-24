import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor,stageFloorHitTest} from "../core/xianshi-stage.mjs";
import {planStagePlanes} from "../core/stage-paint.mjs";
import {WENQUAN_MANIFEST_SHA256} from "../core/original-mode40-wenquan-resources.mjs";

const raw=readFileSync(new URL("../assets/wenquan/stage.json",import.meta.url));
const manifest=JSON.parse(raw),stage=manifest.geometry;
test("source Wenquan has ten ordered platforms, original fixed-front shape and exact water track",()=>{
 assert.equal(createHash("sha256").update(raw).digest("hex"),WENQUAN_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos],
  [0,1000,600,570,1000,{x:374.1,y:569.85},{x:637.1,y:569.85}]);
 assert.deepEqual(stage.floors,[[-2,73.933837890625,442.05],[227.5,315.46844482421875,442.05],[19.95,287.0150482177734,412.55],
  [36.45,270.49541015625,273.45],[69.45,236.4490539550781,104.9],[676,751.933837890625,442.05],[905.5,993.4684448242188,442.05],
  [697.95,965.0150482177735,412.55],[714.45,948.49541015625,273.45],[747.45,914.4490539550782,104.9]].map(([xFrom,xTo,y])=>({xFrom,xTo,y})));
 assert.deepEqual(manifest.absentPlanes,["front"]);
 assert.deepEqual(manifest.layers.map(l=>[l.id,l.depth,l.x,l.y,l.width,l.height]),[
  ["bg",1,0,0,800,600],["map",3,0,61.65,1000.0457763671875,539],["front_fix",6,321.24499893188477,492.4,342.0156555175781,86]]);
 assert.equal(createHash("sha256").update(readFileSync(new URL("../assets/wenquan/water.mp3",import.meta.url))).digest("hex"),manifest.music.sha256);
 for(const f of stage.floors){
  const x=(f.xFrom+f.xTo)/2;assert.equal(findStageFloor(stage,x,f.y,5),f);
  assert(!stageFloorHitTest(f,f.xFrom,f.y,5));assert(!stageFloorHitTest(f,f.xTo,f.y,5));assert(!stageFloorHitTest(f,x,f.y+5,5));
 }
 const images=Object.fromEntries(manifest.assets.map(a=>[a.id,{}])),actorAreas=[{x:374,y:530,width:20,height:40}];
 for(const x of [0,200]){
  const paint=planStagePlanes({camera:{rect:{x,y:0,width:800,height:600},scale:1},layers:manifest.layers,images,actorAreas});
  assert.equal(paint.planes.front_fix[0].alpha,1);assert.equal(paint.planes.front_fix[0].x,321.24499893188477);
  assert.equal(paint.planes.front_fix[0].y,492.4);assert.deepEqual(paint.planes.front,[]);
 }
});
test("real stock movement climbs opposite source stairs and drops outside strict ledges",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","guard"]}}),
  pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<300&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s),JSON.stringify([s.p1.x,s.p1.y,s.p1.frame,s.p2.x,s.p2.y,s.p2.frame]));};
 const idle=(seat,y)=>a=>a[seat].frame===1&&a[seat].y===y;
 const jump=(seat,from,to)=>{
  const p1=seat==="p1"?{jump:true}:{},p2=seat==="p2"?{jump:true}:{};
  wait(a=>a[seat].y<from-10,p1,p2);wait(a=>a[seat].move.evidence.event==="air-launch",p1,p2);
  wait(idle(seat,to));
 };
 const drop=(seat,to)=>{
  const p1=seat==="p1"?{down:true,jump:true}:{},p2=seat==="p2"?{down:true,jump:true}:{};
  wait(a=>a[seat].frame===69,p1,p2);wait(idle(seat,to));
 };
 wait(a=>idle("p1",570)(a)&&idle("p2",570)(a));
 wait(a=>a.p1.x<155,{left:true});wait(idle("p1",570));
 jump("p1",570,412.55);jump("p1",412.55,273.45);jump("p1",273.45,104.9);
 wait(a=>a.p1.x<=10,{left:true});wait(a=>idle("p1",442.05)(a)&&a.p1.x===10);drop("p1",570);
 wait(a=>a.p1.x>400,{right:true});wait(idle("p1",570));
 wait(a=>a.p2.x>845,{}, {right:true});wait(idle("p2",570));
 jump("p2",570,412.55);jump("p2",412.55,273.45);jump("p2",273.45,104.9);
 wait(a=>a.p2.x>=990,{}, {right:true});wait(a=>idle("p2",442.05)(a)&&a.p2.x===990);
 wait(a=>a.p2.frame===1018,{}, {down:true});drop("p2",570);
});
