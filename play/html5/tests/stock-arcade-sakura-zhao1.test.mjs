import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalSakuraZhao1,isOriginalSakuraZhao1} from "../core/original-stock-sakura-zhao1.mjs";
import * as interruption from "../core/stock-sakura-zhao1.mjs";
import {beginSakuraZhao1,stepSakuraZhao1,spawnSakuraZhao1Shot,advanceSakuraZhao1Shot,sampleSakuraZhao1Shot} from "../core/stock-sakura-zhao1.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
const assets=new URL("../assets/stock-sakura-zhao1/",import.meta.url);
let pack;
const setup=async()=>{
 if(pack)return pack;
 const descriptors=new Map(["location","fetch","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  globalThis.location={origin:assets.origin};
  globalThis.fetch=async url=>{assert(url.href.startsWith(assets.href));const b=await readFile(url);const r=new Response(b,{headers:{"content-type":url.pathname.endsWith("json")?"application/json":url.pathname.endsWith("png")?"image/png":"audio/wav"}});Object.defineProperty(r,"url",{value:url.href});return r;};
  globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
  globalThis.OfflineAudioContext=class{async decodeAudioData(raw){const b=Buffer.from(raw);let o=12,fmt=null,data=0;while(o+8<=b.length){const k=b.toString("ascii",o,o+4),n=b.readUInt32LE(o+4);if(k==="fmt ")fmt=[b.readUInt16LE(o+10),b.readUInt32LE(o+12)];if(k==="data")data=n;o+=8+n+n%2;}return {length:data/(fmt[0]*2),numberOfChannels:fmt[0],sampleRate:fmt[1]};}};
  pack=await loadOriginalSakuraZhao1();assert(isOriginalSakuraZhao1(pack));return pack;
 }finally{for(const [k,d] of descriptors)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
};
const camera={zoom:1,autoZoomMin:1,screenRect:{x:0,y:0,width:800,height:600}};
const options={stage,camera,animation:true};
const seed=face=>({id:"sakura",actorSymbol:629,slot:"p2",alive:true,grounded:true,inAir:false,isTouchBottom:true,active:"move",pose:"idle",actionState:0,frame:1,cachedBodyFrame:1,isAllowBeHit:true,hitGap:0,x:500,y:570,facing:face,vecX:0,vecY:0});
test("signed actor native cast spawns #249 then #259 exactly once, mirrored",async()=>{
 const p=await setup();
 for(const face of [-1,1]){
  let a=beginSakuraZhao1(p,seed(face),{action:"zhao1"},{enabled:true});assert(a);
  assert.equal(a.frame,358);assert(!beginSakuraZhao1({...p},seed(face),{action:"zhao1"},{enabled:true}));
  const shots=[],sounds=[],qi=[];
  for(let i=0;i<38;i++){a=stepSakuraZhao1(p,a,options);assert(a);if(a.qiDelta)qi.push([a.frame,a.qiDelta]);if(a.cue)sounds.push(a.frame);if(a.spawn){const shot=spawnSakuraZhao1Shot(p,a);assert(shot);assert.equal(spawnSakuraZhao1Shot(p,a),null);assert(Math.abs((shot.x-a.x)*face-(shot.symbol===249?30.1:34.6))<1e-9);shots.push(shot);}}
  assert.deepEqual(qi,[[359,5]]);assert.deepEqual(sounds,[367,377]);assert.deepEqual(shots.map(s=>[s.symbol,s.left,s.hp,s.vecX,s.facing]),[[249,1,30,15*face,face],[259,3,70,15*face,face]]);
  assert.equal(a.frame,1);assert.equal(shots[1].hold,120);
 }
});
test("single shared collision, repeated #259 hit limit, no missed/forged receipts",async()=>{
 const p=await setup();
 let a=beginSakuraZhao1(p,seed(1),{action:"zhao1"},{enabled:true});
 while(a.frame<377)a=stepSakuraZhao1(p,a,options);
 let s=spawnSakuraZhao1Shot(p,a);assert(s);
 const off={left:9999,right:10000,top:0,bottom:1};assert.equal(sampleSakuraZhao1Shot(p,s,off),null);
 const body={left:s.x-50,right:s.x+50,top:s.y-50,bottom:s.y+50};assert.equal(sampleSakuraZhao1Shot(p,{...s},body),null);
 for(let n=3;n>0;n--){const r=sampleSakuraZhao1Shot(p,s,body);assert(r);assert.equal(r.hitVO.id,"zh1");assert.equal(r.hitVO.power,30);s=r.updated;assert.equal(s.left,n-1);assert.equal(s.vecX,3);assert.equal(s.phase,n===1?"hit":"flight");}
 assert.equal(sampleSakuraZhao1Shot(p,s,body),null);
 assert.equal(s.frame,16);let t=0;while(s&&t++<10)s=advanceSakuraZhao1Shot(p,s,true,stage);assert.equal(s,null);
});
test("native wall cast, world freeze, independent projectile clock and wall speed",async()=>{
 const p=await setup();
 let a=beginSakuraZhao1(p,{...seed(-1),x:10,isTouchSide:true},{action:"zhao1"},{enabled:true});assert(a);
 assert.equal(stepSakuraZhao1(p,a,{...options,worldRan:false}),a);
 while(a.frame<377)a=stepSakuraZhao1(p,a,options);
 let s=spawnSakuraZhao1Shot(p,a);assert(s);
 const {x,y}=s,body={left:x-50,right:x+50,top:y-50,bottom:y+50};
 while(a.frame!==1)a=stepSakuraZhao1(p,a,options);
 assert(a.active==="move");assert.equal(s.hold,120);
 const h=sampleSakuraZhao1Shot(p,s,body,{wall:true});assert(h);assert.equal(h.updated.hitSpeedX,-1.5);
 const d=advanceSakuraZhao1Shot(p,h.updated,false,stage);
 assert(d);assert.equal(d.x,x-.75);assert.equal(d.hold,119);assert.equal(d.frame,h.updated.frame);
});

test("source F365 prethrow interruption revokes the actual cast before either detached bullet can spawn",async()=>{
 const p=await setup();
 for(const facing of [-1,1]){
  let a=beginSakuraZhao1(p,seed(facing),{action:"zhao1"},{enabled:true});
  while(a.frame<365)a=stepSakuraZhao1(p,a,options);
  assert.equal(interruption.canInterruptSakuraZhao1BeforeThrow?.(p,a),true);
  assert.equal(interruption.canInterruptSakuraZhao1BeforeThrow(p,{...a}),false);
  assert.equal(interruption.canInterruptSakuraZhao1BeforeThrow({...p},a),false);
  assert(interruption.retireSakuraZhao1BeforeThrow(p,a));
  assert(!interruption.canInterruptSakuraZhao1BeforeThrow(p,a));
  assert(!interruption.retireSakuraZhao1BeforeThrow(p,a));
  assert.equal(stepSakuraZhao1(p,a,options),null);assert.equal(spawnSakuraZhao1Shot(p,a),null);
  let late=beginSakuraZhao1(p,seed(facing),{action:"zhao1"},{enabled:true});while(late.frame<367)late=stepSakuraZhao1(p,late,options);
  assert(!interruption.canInterruptSakuraZhao1BeforeThrow(p,late));assert(!interruption.retireSakuraZhao1BeforeThrow(p,late));
  assert(spawnSakuraZhao1Shot(p,late));
 }
});
