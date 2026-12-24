import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor,stageFloorHitTest} from "../core/xianshi-stage.mjs";
import {PUBU_MANIFEST_SHA256} from "../core/original-mode40-pubu-resources.mjs";

const raw=readFileSync(new URL("../assets/pubu/stage.json",import.meta.url));
const manifest=JSON.parse(raw),stage=manifest.geometry;
test("source Pubu has eleven exact ordered stone ledges and no foreground layer",()=>{
 assert.equal(createHash("sha256").update(raw).digest("hex"),PUBU_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos],
  [0,1000,600,571,1000,{x:366.1,y:478.35},{x:637.1,y:469.85}]);
 assert.deepEqual(stage.floors,[[.25,68.60556030273438,362.15],[14.7,204.5597717285156,497.1],[796.85,987.590966796875,495.1],
  [129.6,194.60701904296874,350.2],[177.6,242.60701904296874,268.15],[768.2,828.826220703125,275.15],[808.2,868.826220703125,350.8],
  [877.9,1000.8518890380859,361.8],[328.4,397.2087463378906,478.75],[465.45,534.2587463378907,512.8],[603,671.8087463378906,469.75]].map(([xFrom,xTo,y])=>({xFrom,xTo,y})));
 assert.deepEqual(manifest.absentPlanes,["front_fix","front"]);
 assert.deepEqual(manifest.layers.map(l=>[l.id,l.depth,l.y,l.width,l.height]),[["bg",1,0,800,600],["map",3,239.15,1000.0457763671875,361]]);
 assert.equal(createHash("sha256").update(readFileSync(new URL("../assets/pubu/pubu.mp3",import.meta.url))).digest("hex"),manifest.music.sha256);
 for(const f of stage.floors){
  const x=(f.xFrom+f.xTo)/2;assert.equal(findStageFloor(stage,x,f.y,5),f);
  assert(!stageFloorHitTest(f,f.xFrom,f.y,5));assert(!stageFloorHitTest(f,f.xTo,f.y,5));assert(!stageFloorHitTest(f,x,f.y+5,5));
 }
});
test("natural original K follows both opposite platform stairs, strict right ledge and source drop",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","guard"]}}),
   pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<300&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s));};
 const idle=(seat,y)=>a=>a[seat].frame===1&&a[seat].y===y;
 const jump=(seat,from,to,double=false)=>{
  const p1=seat==="p1"?{jump:true}:{},p2=seat==="p2"?{jump:true}:{};
  wait(a=>a[seat].y<from-10,p1,p2);
  if(double)wait(a=>a[seat].move.evidence.event==="air-launch",p1,p2);
  wait(idle(seat,to));
 };
 wait(a=>idle("p1",478.75)(a)&&idle("p2",469.75)(a));
 wait(a=>a.p1.x<163,{left:true});wait(idle("p1",571));jump("p1",571,497.1);jump("p1",497.1,350.2,true);
 wait(a=>a.p1.x>=183,{right:true});wait(a=>a.p1.frame===1);jump("p1",350.2,268.15);
 wait(a=>a.p1.x<=10,{left:true});wait(idle("p1",571));assert.equal(s.p1.x,10);
 wait(a=>a.p2.x>846,{right:true},{right:true});wait(idle("p2",571));jump("p2",571,495.1);jump("p2",495.1,350.8,true);
 wait(a=>a.p2.x<823,{}, {left:true});wait(a=>a.p2.frame===1);jump("p2",350.8,275.15);
 wait(a=>a.p1.x>405,{right:true});wait(a=>a.p1.frame===1);
 wait(a=>a.p2.x>=990,{}, {right:true});wait(a=>idle("p2",361.8)(a)&&a.p2.x===990);
 wait(a=>a.p2.frame===1018,{}, {down:true});wait(a=>a.p2.frame===69,{}, {down:true,jump:true});wait(idle("p2",571));
 assert.equal(s.p2.x,990);
});
