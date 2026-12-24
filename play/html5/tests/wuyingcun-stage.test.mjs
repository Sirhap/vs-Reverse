import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor,stageFloorHitTest} from "../core/xianshi-stage.mjs";
import {planStagePlanes} from "../core/stage-paint.mjs";
import {WUYINGCUN_MANIFEST_SHA256} from "../core/original-mode40-wuyingcun-resources.mjs";
const raw=readFileSync(new URL("../assets/wuyingcun/stage.json",import.meta.url));
const manifest=JSON.parse(raw),stage=manifest.geometry;
test("source Wuyingcun uses exact 1500px geometry, seven unnamed platforms and parallax direct-shape front",()=>{
 assert.equal(createHash("sha256").update(raw).digest("hex"),WUYINGCUN_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos],
  [0,1499.8,600,569.5,1500,{x:734.1,y:568.85},{x:997.1,y:568.85}]);
 assert.deepEqual(stage.floors,[[69.2,590.4268829345704,429.1],[706.35,1039.5424438476562,429.1],
  [1181.5,1340.6438293457031,430.1],[1408.05,1472.704541015625,529.65],[1054.95,1119.604541015625,530.15],
  [624.35,679.0092712402344,497.15],[36.75,96.91044616699219,529.65]].map(([xFrom,xTo,y])=>({xFrom,xTo,y})));
 assert.deepEqual(manifest.absentPlanes,["front_fix"]);
 assert.deepEqual(manifest.layers.map(l=>[l.id,l.depth,l.x,l.y,l.width,l.height]),[
  ["bg",1,0,0,800,600],["map",3,0,-.15,1500.0686645507812,600],["front",6,593.5074615478516,431.1,569.0260467529297,170]]);
 assert.equal(createHash("sha256").update(readFileSync(new URL("../assets/liuhunjie/village.mp3",import.meta.url))).digest("hex"),manifest.music.sha256);
 for(const f of stage.floors){
  const x=(f.xFrom+f.xTo)/2;assert.equal(findStageFloor(stage,x,f.y,5),f);
  assert(!stageFloorHitTest(f,f.xFrom,f.y,5));assert(!stageFloorHitTest(f,f.xTo,f.y,5));assert(!stageFloorHitTest(f,x,f.y+5,5));
 }
 const images=Object.fromEntries(manifest.assets.map(a=>[a.id,{}])),actorAreas=[{x:734,y:530,width:20,height:40}];
 for(const [x,y] of [[0,0],[600,120]]){
  const paint=planStagePlanes({camera:{rect:{x,y,width:800,height:600},scale:1},layers:manifest.layers,images,actorAreas});
  assert.equal(paint.planes.front[0].alpha,1);assert.equal(paint.planes.front[0].x,593.5074615478516-x*.1);
  assert.equal(paint.planes.front[0].y,431.1+(600-y)*.1);assert.deepEqual(paint.planes.front_fix,[]);
 }
});
test("real local movement traverses source wide camera and both distinct cliff routes",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","guard"]}}),
  pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<600&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s),JSON.stringify([s.p1.x,s.p1.y,s.p1.frame,s.p2.x,s.p2.y,s.p2.frame]));};
 const idle=(seat,y)=>a=>a[seat].frame===1&&a[seat].y===y;
 const jump=(seat,from,to,double=false)=>{
  const p1=seat==="p1"?{jump:true}:{},p2=seat==="p2"?{jump:true}:{};
  wait(a=>a[seat].y<from-10,p1,p2);if(double)wait(a=>a[seat].move.evidence.event==="air-launch",p1,p2);
  wait(idle(seat,to));
 };
 wait(a=>idle("p1",569.5)(a)&&idle("p2",569.5)(a));
 wait(a=>a.p1.x<89,{left:true},{left:true});wait(a=>idle("p1",569.5)(a)&&idle("p2",569.5)(a));
 jump("p1",569.5,529.65);jump("p1",529.65,429.1);
 wait(a=>a.p1.x<=10,{left:true});wait(a=>idle("p1",569.5)(a)&&a.p1.x===10);
 wait(a=>a.p2.x>1295,{right:true},{right:true});wait(a=>idle("p1",569.5)(a)&&idle("p2",569.5)(a));
 jump("p2",569.5,430.1,true);
 wait(a=>a.p2.x>1430,{}, {right:true});wait(idle("p2",529.65));
 wait(a=>a.p2.frame===1018,{}, {down:true});
 wait(a=>a.p2.frame===69,{}, {down:true,jump:true});wait(idle("p2",569.5));
 wait(a=>a.p2.x>=1489.8,{}, {right:true});wait(a=>idle("p2",569.5)(a)&&a.p2.x===1489.8);
});
