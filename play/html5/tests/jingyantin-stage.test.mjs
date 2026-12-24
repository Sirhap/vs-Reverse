import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor,stageFloorHitTest} from "../core/xianshi-stage.mjs";
import {planStagePlanes} from "../core/stage-paint.mjs";
import {JINGYANTIN_MANIFEST_SHA256} from "../core/original-mode40-jingyantin-resources.mjs";
const raw=readFileSync(new URL("../assets/jingyantin/stage.json",import.meta.url)),m=JSON.parse(raw),stage=m.geometry;
test("Original Jingyantin: eleven exact platforms, independent optical bounds and original wind",()=>{
 assert.equal(createHash("sha256").update(raw).digest("hex"),JINGYANTIN_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos],
  [0,1000,600,570,999.9,{x:374.1,y:569.85},{x:637.1,y:569.85}]);
 assert.deepEqual(stage.floors,[
  [35.05,206.1906707763672,444.2],[310.75,547.9173583984375,443.2],[775,928.4160614013672,442.2],
  [783.1,923.5121398925781,282.15],[787.1,927.5121398925781,179.15],[401.05,466.0066650390625,218.85],
  [341,517.9691467285156,178.85],[348,524.9691467285156,50.8],[793,914.9573974609375,50.8],
  [-.95,295.08118896484376,325.9],[-.95,295.08118896484376,414.9]].map(([xFrom,xTo,y])=>({xFrom,xTo,y})));
 for(const f of stage.floors){
  assert.equal(findStageFloor(stage,(f.xFrom+f.xTo)/2,f.y,5),f);
  assert(!stageFloorHitTest(f,f.xFrom,f.y,5)&&!stageFloorHitTest(f,f.xTo,f.y,5));
 }
 assert.deepEqual(m.absentPlanes,["front_fix"]);assert.equal(m.layers.length,3);
 const map=m.layers[1],front=m.layers[2];assert.deepEqual([map.x,map.y,map.width,map.height],[0,-142.35,1000.0457763671875,743]);
 assert.deepEqual([front.x,front.y,front.width,front.height],[452.5510093688965,217.90000000000003,66.00302124023438,383]);
 assert.deepEqual(front.opticalBounds,{x:452.55,y:217.90000000000003,width:65.95,height:382.95});
 assert.equal(createHash("sha256").update(readFileSync(new URL("../assets/jianchang/wind.mp3",import.meta.url))).digest("hex"),m.music.sha256);
 const images=Object.fromEntries(m.assets.map(a=>[a.id,{}]));
 const paint=actorAreas=>planStagePlanes({camera:{rect:{x:180,y:100,width:800,height:600},scale:1},layers:m.layers,images,actorAreas});
 const hit=paint([{x:450,y:550,width:20,height:20}]);
 assert.equal(hit.planes.front[0].alpha,.5);assert.equal(hit.planes.front[0].x,front.x-18);
 assert.equal(hit.planes.front[0].y,front.y+50);assert.deepEqual(hit.planes.front_fix,[]);
 const clear=paint([{x:100,y:550,width:20,height:20}]);assert.equal(clear.planes.front[0].alpha,1);
 const tangent=paint([{x:414.55,y:550,width:20,height:20}]);assert.equal(tangent.planes.front[0].alpha,1);
});
test("West and east true native ledge routes and eastern guard-drop",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","guard"]}}),
  pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<900&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s),JSON.stringify([s.p1.x,s.p1.y,s.p1.frame,s.p2.x,s.p2.y,s.p2.frame]));};
 const idle=(seat,y)=>a=>a[seat].frame===1&&a[seat].y===y;
 const jump=(seat,from,to,double=false)=>{
  const p1=seat==="p1"?{jump:true}:{},p2=seat==="p2"?{jump:true}:{};
  wait(a=>a[seat].y<from-10,p1,p2);
  if(double)wait(a=>a[seat].move.evidence.event==="air-launch",p1,p2);
  wait(idle(seat,to));
 };
 wait(a=>idle("p1",570)(a)&&idle("p2",570)(a));
 wait(a=>a.p1.x<250,{left:true});wait(idle("p1",570));
 jump("p1",570,414.9,true);jump("p1",414.9,325.9);
 wait(a=>a.p1.x<=10,{left:true});wait(a=>a.p1.x===10&&idle("p1",325.9)(a));
 wait(a=>a.p1.x>295.09,{right:true});wait(idle("p1",570));
 wait(a=>a.p2.x>830,{}, {right:true});wait(idle("p2",570));
 jump("p2",570,442.2,true);jump("p2",442.2,282.15,true);
 jump("p2",282.15,179.15);jump("p2",179.15,50.8,true);
 for(const y of [179.15,282.15,442.2,570]){
  wait(a=>a.p2.frame===1018,{}, {down:true});
  wait(a=>a.p2.frame===69,{}, {down:true,jump:true});wait(idle("p2",y));
 }
 wait(a=>a.p2.x>=990,{}, {right:true});wait(a=>a.p2.x===990&&idle("p2",570)(a));
});
