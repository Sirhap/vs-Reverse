import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalSasukeGroundU,isOriginalSasukeGroundU} from "../core/original-stock-sasuke-ground-u.mjs";
import {beginArcadeSasukeZhao1State,stepArcadeSasukeZhao1State,readArcadeSasukeZhao1StateHit} from "../core/stock-arcade-sasuke-zhao1.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
const assets=new URL("../assets/",import.meta.url);
let pack;
const setup=async()=>{
 if(pack)return pack;
 const descriptors=new Map(["location","fetch","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  globalThis.location={origin:assets.origin};
  globalThis.fetch=async url=>{assert(url.href.startsWith(assets.href));const b=await readFile(url),r=new Response(b,{headers:{"content-type":url.pathname.endsWith("json")?"application/json":url.pathname.endsWith("png")?"image/png":"audio/wav"}});Object.defineProperty(r,"url",{value:url.href});return r;};
  globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
  globalThis.OfflineAudioContext=class{async decodeAudioData(raw){const b=Buffer.from(raw);return {length:b.readUInt32LE(40)/(2*b.readUInt16LE(22)),numberOfChannels:b.readUInt16LE(22),sampleRate:b.readUInt32LE(24)};}};
  pack=await loadOriginalSasukeGroundU();assert(isOriginalSasukeGroundU(pack));return pack;
 }finally{for(const [k,d] of descriptors)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
};
const camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
const seed=facing=>({id:"sasuke",actorSymbol:548,slot:"p2",alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,active:"move",pose:"walk",actionState:0,frame:12,cachedBodyFrame:12,isAllowBeHit:true,hitGap:0,x:500,y:570,facing,vecX:8*facing,vecY:0});
const target=facing=>({id:"ichigo",actorSymbol:642,slot:"p1",alive:true,grounded:true,inAir:false,isTouchBottom:true,x:500+86.25*facing,y:570,facing});
test("source legal same-facing ordinary walk and signed ground U opens exact timeline; both mirrors",async()=>{
 const p=await setup();
 for(const d of [-1,1]){
  let a=beginArcadeSasukeZhao1State(p,seed(d),{action:"zhao1"},{enabled:true,stage,camera});
  assert(a);assert.equal(a.frame,360);assert.equal(a.x,500+4*d);assert.equal(a.vecX,0);
  assert.equal(beginArcadeSasukeZhao1State({...p},seed(d),{action:"zhao1"},{enabled:true,stage,camera}),null);
  assert.equal(beginArcadeSasukeZhao1State(p,{...seed(d),slot:"p1"},{action:"zhao1"},{enabled:true,stage,camera}),null);
  const sounds=[],hits=[],wide={left:-1000,right:3000,top:-1000,bottom:1000};
  while(a.frame<388){a=stepArcadeSasukeZhao1State(p,a,{stage,camera,animation:true,target:target(d)});assert(a);
    if(a.frame===361)assert.equal(a.qiDelta,5);if(a.frame===366)assert.equal(a.x,target(d).x-30*d);
    if(a.soundId)sounds.push([a.frame,a.soundId]);
    const h=readArcadeSasukeZhao1StateHit(p,a,wide,{animation:true});if(h)hits.push([a.frame,h.hitVO.power,h.hitVO.hitType,h.hitVO.hurtType]);
  }
  assert.deepEqual(sounds,[[366,155],[372,53],[376,50],[377,53]]);
  assert.deepEqual(hits,[[373,40,2,0],[374,40,2,0],[375,40,2,0],[380,70,3,1],[381,70,3,1],[382,70,3,1]]);
  assert.equal(readArcadeSasukeZhao1StateHit(p,{...a},wide,{animation:true}),null);
 }
});
