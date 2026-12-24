import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor,stageFloorHitTest} from "../core/xianshi-stage.mjs";
import {planStagePlanes} from "../core/stage-paint.mjs";
import {SHUANGJI_MANIFEST_SHA256} from "../core/original-mode40-shuangji-resources.mjs";
const raw=readFileSync(new URL("../assets/shuangji/stage.json",import.meta.url)),m=JSON.parse(raw),stage=m.geometry;
test("Original Sokyoku source three platform strict bounds, map crop, no foreground and original wind",()=>{
 assert.equal(createHash("sha256").update(raw).digest("hex"),SHUANGJI_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos],
  [0,1000,600,572,999.85,{x:374.1,y:571.85},{x:637.1,y:571.85}]);
 assert.deepEqual(stage.floors,[[273.8,774.0166748046875,478.6],[.25,425.0111999511719,372.35],[655.4,999.2423156738281,372.35]].map(([xFrom,xTo,y])=>({xFrom,xTo,y})));
 for(const f of stage.floors){
  assert.equal(findStageFloor(stage,(f.xFrom+f.xTo)/2,f.y,5),f);
  assert(!stageFloorHitTest(f,f.xFrom,f.y,5)&&!stageFloorHitTest(f,f.xTo,f.y,5));
 }
 assert.deepEqual(m.absentPlanes,["front_fix","front"]);
 assert.equal(m.layers.length,2);const map=m.layers[1];assert(Math.abs(map.x-.55*65539/65536)<1e-8);assert.equal(map.y,362.15);
 assert.equal(map.width,1000*65539/65536);assert.equal(map.height,237);
 assert.equal(createHash("sha256").update(readFileSync(new URL("../assets/jianchang/wind.mp3",import.meta.url))).digest("hex"),m.music.sha256);
 const images=Object.fromEntries(m.assets.map(a=>[a.id,{}]));
 const planned=planStagePlanes({camera:{rect:{x:180,y:100,width:800,height:600},scale:1},layers:m.layers,images,actorAreas:[{x:100,y:550,width:20,height:20}]});
 assert.deepEqual(planned.planes.front,[]);assert.deepEqual(planned.planes.front_fix,[]);
});
test("West and east real source ledge routes; west ledge edge and eastern guard-drop",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","guard"]}}),pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<900&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s),JSON.stringify([s.p1.x,s.p1.y,s.p1.frame,s.p2.x,s.p2.y,s.p2.frame]));};
 const idle=(seat,y)=>a=>a[seat].frame===1&&a[seat].y===y;
 const jump=(seat,from,to)=>{
  wait(a=>a[seat].y<from-10,seat==="p1"?{jump:true}:{},seat==="p2"?{jump:true}:{});
  wait(idle(seat,to));
 };
 wait(a=>idle("p1",572)(a)&&idle("p2",572)(a));
 jump("p1",572,478.6);jump("p1",478.6,372.35);
 wait(a=>a.p1.x<=10,{left:true});wait(a=>a.p1.x===10&&idle("p1",372.35)(a));
 wait(a=>a.p1.x>425.02,{right:true});wait(idle("p1",478.6));
 jump("p2",572,478.6);wait(a=>a.p2.x>700,{}, {right:true});wait(idle("p2",478.6));
 jump("p2",478.6,372.35);wait(a=>a.p2.x>=990,{}, {right:true});wait(a=>a.p2.x===990&&idle("p2",372.35)(a));
 wait(a=>a.p2.frame===1018,{}, {down:true});wait(a=>a.p2.frame===69,{}, {down:true,jump:true});wait(idle("p2",572));
 wait(a=>a.p1.x>774.02,{right:true});wait(idle("p1",572));
});
