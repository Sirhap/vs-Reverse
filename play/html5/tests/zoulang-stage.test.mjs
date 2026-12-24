import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor} from "../core/xianshi-stage.mjs";
import {planStagePlanes} from "../core/stage-paint.mjs";
import {ZOULANG_MANIFEST_SHA256} from "../core/original-mode40-zoulang-resources.mjs";
const raw=readFileSync(new URL("../assets/zoulang/stage.json",import.meta.url)),m=JSON.parse(raw),stage=m.geometry;
test("Original Thirteen Divisions source floor is empty, five distinct optical clips share one pixel asset",()=>{
 assert.equal(createHash("sha256").update(raw).digest("hex"),ZOULANG_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos,stage.floors],
  [0,1307,600,554,1307,{x:494.1,y:553.85},{x:757.1,y:553.85},[]]);
 assert.equal(findStageFloor(stage,640,420,200),null);assert.deepEqual(m.absentPlanes,["front_fix"]);
 const front=m.layers.filter(l=>l.plane==="front"),sx=65539/65536;
 assert.deepEqual(front.map(l=>[l.depth,l.symbolId]),[[1,12],[3,13],[5,14],[7,12],[9,14]]);
 assert.equal(new Set(front.map(l=>l.assetId)).size,1);
 for(const [i,child] of [[0,-4620],[1,4179],[2,12978],[3,-13419],[4,21777]]){
  const l=front[i];assert(Math.abs(l.x-(430.5+child/20*sx))<1e-8);
  assert(Math.abs(l.opticalBounds.x-(430.5+child/20))<1e-8);
  assert(Math.abs(l.y-408.4)<1e-8);assert.equal(l.width,32*sx);assert.equal(l.opticalBounds.width,32);
 }
 assert.equal(createHash("sha256").update(readFileSync(new URL("../assets/liuhunjie/village.mp3",import.meta.url))).digest("hex"),m.music.sha256);
 const images=Object.fromEntries(m.assets.map(a=>[a.id,{}])),camera={rect:{x:180,y:0,width:800,height:600},scale:1};
 const base=front[1].opticalBounds,x=base.x-18,y=base.y+60;
 const render=areas=>planStagePlanes({camera,layers:m.layers,images,actorAreas:areas}).planes.front;
 const optical=render([{x:x+1,y:y+1,width:1,height:1}]);assert.deepEqual(optical.map(p=>p.alpha),[1,.5,1,1,1]);
 assert.deepEqual(render([{x:x-1,y:y+1,width:1,height:1}]).map(p=>p.alpha),[1,1,1,1,1]);
 assert.deepEqual(render([]).map(p=>p.alpha),[1,1,1,1,1]);
 assert.equal(optical[1].x,front[1].x-18);assert.equal(optical[1].y,front[1].y+60);
});
test("No invented platform: both distinct wall routes and double K land back on exactly y554",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump"]}}),pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<900&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s),JSON.stringify([s.p1.x,s.p1.y,s.p1.frame,s.p2.x,s.p2.y,s.p2.frame]));};
 const idle=(seat,y=554)=>a=>a[seat].frame===1&&a[seat].y===y;
 wait(a=>idle("p1")(a)&&idle("p2")(a));
 wait(a=>a.p1.x<=10,{left:true},{left:true});wait(a=>a.p1.x===10&&idle("p1")(a)&&idle("p2")(a));
 wait(a=>a.p1.y<544,{jump:true});wait(a=>a.p1.move.evidence.event==="air-launch",{jump:true});wait(idle("p1"));
 wait(a=>a.p2.x>=1297,{right:true},{right:true});wait(a=>a.p2.x===1297&&idle("p1")(a)&&idle("p2")(a));
 wait(a=>a.p2.y<544,{}, {jump:true});wait(a=>a.p2.move.evidence.event==="air-launch",{}, {jump:true});wait(idle("p2"));
 assert.equal(s.p2.y,554);assert.equal(s.p2.x,1297);
});
