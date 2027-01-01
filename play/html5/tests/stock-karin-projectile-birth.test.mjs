import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {loadOriginalKarinProjectiles,isOriginalKarinProjectiles} from "../core/original-stock-karin.mjs";
import {enterKarinGround,stepKarinGround} from "../core/stock-karin-ground.mjs";
import {readKarinProjectileSpec,sampleKarinProjectile} from "../core/stock-karin-projectiles.mjs";
import {ground} from "../core/stock-training-karin.mjs";

// Real local registered bytes. Adapters read headers only; the default
// browser test, not this Node fixture, asserts decoded audio and painting.
const assetRoot=fileURLToPath(new URL("../assets/stock-karin-projectiles/",import.meta.url));
globalThis.location={origin:"null"};
globalThis.fetch=async input=>{
 const u=new URL(input),path=fileURLToPath(u);assert(path.startsWith(assetRoot));
 const bytes=await readFile(path),mime=path.endsWith(".png")?"image/png":path.endsWith(".wav")?"audio/wav":"application/json";
 const response=new Response(bytes,{headers:{"content-type":mime}});
 Object.defineProperty(response,"url",{value:u.href});return response;
};
globalThis.createImageBitmap=async blob=>{
 const b=Buffer.from(await blob.arrayBuffer());assert.equal(b.toString("hex",0,8),"89504e470d0a1a0a");
 return {width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){}};
};
globalThis.OfflineAudioContext=class{
 async decodeAudioData(buffer){
  const b=Buffer.from(buffer);assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WAVE");
  let fmt,data;
  for(let at=12;at+8<=b.length;){const id=b.toString("ascii",at,at+4),len=b.readUInt32LE(at+4),start=at+8;
   if(id==="fmt ")fmt={numberOfChannels:b.readUInt16LE(start+2),sampleRate:b.readUInt32LE(start+4),align:b.readUInt16LE(start+12)};
   if(id==="data")data=len;at=start+len+(len%2);}
  assert(fmt&&Number.isFinite(data));return {...fmt,length:data/fmt.align};
 }
};
const pack=await loadOriginalKarinProjectiles();assert(isOriginalKarinProjectiles(pack));
const entry={karinProjectiles:pack},stage={left:0,right:1600,bottom:600,playerBottom:570};
const clock=(tick,animation=true)=>({mode:40,tick,animation,stage,speedPlus:.5});
const near=(actual,expected,message)=>assert(Math.abs(actual-expected)<1e-8,`${message}: ${actual} vs ${expected}`);
function standing(face,x=300){return {id:"karin",actorSymbol:425,slot:"p2",alive:true,grounded:true,inAir:false,x,y:570,facing:face,active:"move",pose:"idle",actionState:0,frame:1,vecX:0};}
function enter(face,up,x){
 const a=standing(face,x),state=enterKarinGround({projectiles:pack},a,{skill:true,up});
 assert.equal(state.frame,up?494:400);return {...a,...state,active:"karin-ground",karinGround:state,karinShots:[]};
}
function advance(old,tick,animation=true){
 const state=stepKarinGround(pack,old.karinGround,{...clock(tick,animation),constrainedX:old.x});
 const now={...old,...state,karinGround:state};
 return ground.advanceShots(entry,old,now,clock(tick,animation));
}
function until(a,frame){let tick=0;while(a.frame<frame)a=advance(a,++tick);assert.equal(a.frame,frame);return {a,tick};}
// Original marker placement (twips) plus the actor root offset from
// FighterEventCtrl/Bullet. Source GameMainLogicCtrler iterates the live
// GameState vector; newly appended bullets render and move in this callback.
// Values below don't derive from advanceKarinProjectile or its old result.
function expectedBirth(actor,frame){
 const [[,[symbol,placement]]]=Object.entries(pack.shotPlacement(frame));assert.equal(symbol,frame===499?68:169);
 const face=actor.facing,vx=(symbol===68?10:20)*face;
 return {symbol,seedX:actor.x+placement[4]/20*face-.85,x:actor.x+placement[4]/20*face-.85+vx*.5,
  y:actor.y+(placement[5]-444)/20,vx,vy:symbol===68?-.5:0,frame:2,ttl:119,hitsLeft:symbol===68?3:1};
}
function checkBirth(a,f){
 const expected=expectedBirth(a,f),shot=a.karinShots.find(q=>q.sourceFrame===f);assert(shot,`source F${f} did not emit`);
 for(const k of ["symbol","x","y","vx","vy","frame","ttl","hitsLeft"])near(shot[k],expected[k],`F${f} ${k}`);
 assert.equal(shot.phase,"flight");assert.equal(shot.owner,"p2");assert.equal(shot.facing,a.facing);
 return {shot,expected};
}
for(const face of [1,-1]){
 test(`F404/407/410 #169 born and existing shots step exactly once (facing ${face})`,()=>{
  let a=enter(face,false),t=0,previous=[];
  for(let f=401;f<=410;f++){
   a=advance(a,++t);
   for(const old of previous){
    const shot=a.karinShots.find(q=>q.id===old.id);assert(shot);near(shot.x,old.x+10*face,"old shot only steps once");assert.equal(shot.ttl,old.ttl-1);
   }
   if([404,407,410].includes(f)){checkBirth(a,f);assert.equal(a.karinShots.length,[404,407,410].indexOf(f)+1);}
   else assert.equal(a.karinShots.length,previous.length);
   previous=a.karinShots;
  }
  assert.equal(new Set(a.karinShots.map(q=>q.id)).size,3);
 });
 test(`F499 #68 same callback flight, no duplicate source receipt (facing ${face})`,()=>{
  const before=until(enter(face,true),498),a=advance(before.a,before.tick+1);
  const {shot}=checkBirth(a,499);assert.equal(a.karinShots.length,1);
  const again=ground.advanceShots(entry,before.a,a,clock(before.tick+1));
  assert.equal(again.karinShots.length,0,"same source receipt must not emit twice");
  const next=advance(a,before.tick+2);
  assert.equal(next.karinShots.length,1);near(next.karinShots[0].x,shot.x+5*face,"#68 next x");
  near(next.karinShots[0].y,shot.y-.25,"#68 next y");assert.equal(next.karinShots[0].ttl,118);
 });
 test(`F404 #169 first-window geometry: one-pixel overlap, touch and rear miss (facing ${face})`,()=>{
  const {a}=until(enter(face,false),404),{shot,expected}=checkBirth(a,404);
  const b=readKarinProjectileSpec(pack,404).bounds,side=face===1?b.x:-b.x-b.width;
  const L=expected.x+side,R=L+b.width,y=expected.y+b.y+1;
  const victim={id:"ichigo",slot:"p1",alive:true,frame:1,cachedBodyFrame:1,hitGap:0};
  const hitBody={x:face===1?R-1:L,y,width:1,height:1};
  const contact=ground.projectileContact(entry,a,victim,clock(7),()=>hitBody);
  assert(contact.hit);near(contact.hit.rect.width,1,"positive one-pixel source collision");
  assert.equal(contact.hit.sourceFrame,404);
  assert.equal(contact.hit.hitVO.power,50);assert.equal(contact.hit.hitVO.hitType,4);assert.equal(contact.gain,5);
  const impact=contact.state.karinShots[0];assert.deepEqual([impact.phase,impact.frame,impact.hitsLeft,impact.ttl],["hit",6,0,119]);
  assert.equal(ground.projectileContact(entry,{...a,...contact.state},victim,clock(7),()=>hitBody).hit,undefined);
  const tangency={...hitBody,x:face===1?R:L-1};
  const rear={...hitBody,x:face===1?L-3:R+2};
  assert.equal(sampleKarinProjectile(pack,shot,victim,tangency,clock(7)),null);
  assert.equal(sampleKarinProjectile(pack,shot,victim,rear,clock(7)),null);
  assert.equal(sampleKarinProjectile(pack,shot,{...victim,hitGap:1},hitBody,clock(7)),null);
  assert.equal(sampleKarinProjectile(pack,shot,{...victim,cachedBodyFrame:null},hitBody,clock(7)),null);
  assert.equal(sampleKarinProjectile(pack,shot,victim,hitBody,clock(7,false)),null);
  assert(face===1?hitBody.x>expected.seedX+side+b.width:hitBody.x+1<expected.seedX+side,"would not overlap the unadvanced birth");
 });
}
test("newborn beyond the source stage bound retires on its own first callback",()=>{
 const {a}=until(enter(1,false,1590),404);assert(a.karinGround.fire);
 assert(expectedBirth(a,404).x>stage.right+20);assert.deepEqual(a.karinShots,[]);
});
test.after(()=>pack.dispose());
