import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {findStageFloor} from "../core/xianshi-stage.mjs";
import {planStagePlanes} from "../core/stage-paint.mjs";
import {SHIHUNJIETONGDAO_MANIFEST_SHA256} from "../core/original-mode40-shihunjietongdao-resources.mjs";
const raw=readFileSync(new URL("../assets/shihunjietongdao/stage.json",import.meta.url)),m=JSON.parse(raw),stage=m.geometry;
test("Source passage is 1000px with no platform or optical clip; unique shandong BGM signed",()=>{
 assert.equal(createHash("sha256").update(raw).digest("hex"),SHIHUNJIETONGDAO_MANIFEST_SHA256);
 assert.deepEqual([stage.left,stage.right,stage.bottom,stage.playerBottom,stage.stageWidth,stage.p1pos,stage.p2pos,stage.floors],
  [0,1000,600,570,1000,{x:374.1,y:569.85},{x:637.1,y:569.85},[]]);
 assert.equal(findStageFloor(stage,640,420,200),null);assert.deepEqual(m.absentPlanes,["front_fix"]);
 const front=m.layers.find(l=>l.plane==="front"),sx=65539/65536;
 assert.equal(front.depth,5);assert(Math.abs(front.x-(430.5-955.4*sx))<1e-8);
 assert(Math.abs(front.y-526.85)<1e-8);assert.equal(front.width,1964*sx);assert.equal(front.height,73);assert(!Object.hasOwn(front,"opticalBounds"));
 const map=m.layers.find(l=>l.plane==="map");assert.equal(map.y,75.65);assert.equal(map.width,1000*sx);assert.equal(map.height,525);
 assert.equal(createHash("sha256").update(readFileSync(new URL("../assets/shihunjietongdao/shandong.mp3",import.meta.url))).digest("hex"),m.music.sha256);
 const images=Object.fromEntries(m.assets.map(a=>[a.id,{}])),camera={rect:{x:180,y:100,width:800,height:600},scale:1};
 const a=planStagePlanes({camera,layers:m.layers,images,actorAreas:[{x:100,y:550,width:20,height:20}]}).planes.front[0];
 assert.equal(a.alpha,1);assert.equal(a.x,front.x-18);assert.equal(a.y,front.y+50);
});
test("Both source walls and two double-K returns have no ledge interpolation",()=>{
 const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump"]}}),pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:true,ichigoAirJump:true};
 let s=createLocalDuel({mode:40,createActor:createLocalStockActor,stage,fightTime:-1});
 const wait=(fn,p1={},p2={})=>{for(let i=0;i<900&&!fn(s);i++)s=stepLocalDuel(s,[p1,p2],hooks);assert(fn(s),JSON.stringify([s.p1.x,s.p1.y,s.p1.frame,s.p2.x,s.p2.y,s.p2.frame]));};
 const idle=(seat)=>a=>a[seat].frame===1&&a[seat].y===570;
 wait(a=>idle("p1")(a)&&idle("p2")(a));
 wait(a=>a.p1.x<=10,{left:true},{left:true});wait(a=>a.p1.x===10&&idle("p1")(a)&&idle("p2")(a));
 wait(a=>a.p1.y<560,{jump:true});wait(a=>a.p1.move.evidence.event==="air-launch",{jump:true});wait(idle("p1"));
 wait(a=>a.p2.x>=990,{right:true},{right:true});wait(a=>a.p2.x===990&&idle("p1")(a)&&idle("p2")(a));
 wait(a=>a.p2.y<560,{}, {jump:true});wait(a=>a.p2.move.evidence.event==="air-launch",{}, {jump:true});wait(idle("p2"));
 assert.equal(s.p2.y,570);assert.equal(s.p2.x,990);
});
