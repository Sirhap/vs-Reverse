import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {loadOriginalSakuraGroundBisha} from "../core/original-stock-sakura-ground-bisha.mjs";
import * as kernel from "../core/stock-arcade-sakura-ground-bisha.mjs";
const base=new URL("../assets/",import.meta.url);
async function signed(){
 const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const allowed=new Set(["stock-sakura-ground-bisha/manifest.json","stock-sakura-ground-bisha/actor.png","stock-sakura-skill2/sound-58.wav","stock-sakura-zhao1/sound-250.wav"].map(p=>new URL(p,base).href));
 try{
  globalThis.location={origin:base.origin};
  globalThis.fetch=async u=>{assert(allowed.has(u.href),u.href);const bytes=await readFile(u),mime=u.pathname.endsWith(".json")?"application/json":u.pathname.endsWith(".png")?"image/png":"audio/wav";const res=new Response(bytes,{headers:{"content-type":mime}});Object.defineProperty(res,"url",{value:u.href});return res;};
  globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
  globalThis.OfflineAudioContext=class{async decodeAudioData(buf){const b=Buffer.from(buf);return {numberOfChannels:b.readUInt16LE(22),sampleRate:b.readUInt32LE(24),length:b.readUInt32LE(40)/2/b.readUInt16LE(22)};}};
  const pack=await loadOriginalSakuraGroundBisha();assert(pack);return pack;
 }finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
const pack=await signed();
const seed=(facing=1,qi=179.8)=>({id:"sakura",actorSymbol:629,slot:"p2",alive:true,grounded:true,inAir:false,isTouchBottom:true,active:"move",actionState:0,pose:"walk",frame:14,cachedBodyFrame:14,x:500,y:570,facing,qi,vecX:6*facing,vec2X:0});
test("signed Sakura F556→F560 caster-only freeze→F583 resume, original checker only while granted",()=>{
 assert.equal(typeof kernel.beginSakuraGroundBisha,"function");
 for(const facing of [-1,1]){
  const a=seed(facing),b=kernel.beginSakuraGroundBisha(pack,a,{action:"bisha"},{enabled:true});
  assert(b);assert.deepEqual([b.frame,b.actionState,b.casterOnly,b.qi,b.x],[556,12,false,79.80000000000001,500+facing*3]);
  assert.equal(kernel.beginSakuraGroundBisha(pack,seed(facing,99.99),{action:"bisha"},{enabled:true}),null);
  assert.equal(kernel.beginSakuraGroundBisha(pack,{...a,slot:"p1"},{action:"bisha"},{enabled:true}),null);
  assert.equal(kernel.beginSakuraGroundBisha({...pack},a,{action:"bisha"},{enabled:true}),null);
  let s=b,events=[],clock=[];
  for(let i=0;i<170&&s.frame!==588;i++){
   s=kernel.stepSakuraGroundBisha(pack,s,{worldRan:!s.casterOnly,animation:i%2===0});events.push(...s.events);clock.push(s);
  }
  assert.equal(s.frame,588);assert.deepEqual(events,["cinema-start","cinema-end","cue-58"]);
  assert(clock.filter(x=>x.casterOnly).every(x=>x.x===b.x&&x.frame>=560&&x.frame<583));
  assert.equal(s.vecX,18*facing);assert.equal(s.dampingX,.6);assert(s.checker);
  assert.equal(kernel.stepSakuraGroundBisha(pack,{...s},{worldRan:true}),null);
  const target=pack.marker(s,"checker");assert(target);assert.equal(pack.marker(s,"bs1"),null);
  const next=kernel.stepSakuraGroundBisha(pack,s,{worldRan:true,animation:false,targetBody:{left:target.left-40,right:target.right+40,top:target.top,bottom:target.bottom}});
  assert(next&&next.frame===603&&next.branch&&next.actionLabel==="必杀2"&&!next.checker);
  assert.equal(next.qi,b.qi);assert.equal(next.vecX,0);assert.equal(next.events.includes("checker"),true);
  const far={left:2000,right:2010,top:500,bottom:570};
  let miss=s;
  for(let i=0;i<40&&miss.frame!==1;i++)miss=kernel.stepSakuraGroundBisha(pack,miss,{animation:true,worldRan:true,targetBody:far});
  assert.equal(miss.frame,1);assert(!miss.checker);
 }
});
test("real original checker branches to F603; follow-up preserves original 30+200 markers and clocks",()=>{
 const a=seed(1,179.8), start=kernel.beginSakuraGroundBisha(pack,a,{action:"bisha"},{enabled:true});
 let s=start;
 for(let i=0;i<160&&s.frame!==588;i++)s=kernel.stepSakuraGroundBisha(pack,s,{worldRan:!s.casterOnly,animation:i%2===0});
 const mark=pack.marker(s,"checker"),target={left:mark.left-80,right:mark.right+80,top:mark.top,bottom:mark.bottom};
 s=kernel.stepSakuraGroundBisha(pack,s,{worldRan:true,animation:false,targetBody:target});
 assert.equal(s.frame,603);assert(s.branch);
 assert.equal(kernel.readSakuraBishaHit(pack,s,{animation:true,targetBody:target}),null,"cold branch has no current paid damage");
 const frames=[],events=s.events.filter(e=>e!=="checker");
 for(let i=0;i<35&&s.frame!==1;i++){
  s=kernel.stepSakuraGroundBisha(pack,s,{worldRan:true,animation:true});assert(s);
  frames.push(s);events.push(...s.events);
 }
 assert.deepEqual(events,["shine-white","shine-pink","cue-250"]);
 assert.deepEqual([frames.find(s=>s.frame===616).vecX,frames.find(s=>s.frame===616).dampingX],[-12,.6]);
 assert.equal(frames.at(-1).frame,1);
 assert.equal(frames.at(-1).qi,start.qi);
 const live=frames.find(s=>s.frame===604),heavy=frames.find(s=>s.frame===616);
 const body=state=>{const box=pack.marker(state,state===heavy?"bs":"bs1");return {...box};};
 const h=kernel.readSakuraBishaHit(pack,live,{animation:true,targetBody:body(live)});
 assert.deepEqual(h.hitVO,{id:"bs1",power:30,hitType:4,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
 const big=kernel.readSakuraBishaHit(pack,heavy,{animation:true,targetBody:body(heavy)});
 assert.deepEqual(big.hitVO,{id:"bs",power:200,hitType:5,hitx:10,hity:-4,hurtTime:0,hurtType:1,isBreakDef:true});
 assert.equal(kernel.readSakuraBishaHit(pack,{...live},{animation:true,targetBody:body(live)}),null);
 assert.equal(kernel.readSakuraBishaHit(pack,live,{animation:false,targetBody:body(live)}),null);
 assert.equal(kernel.readSakuraBishaHit(pack,live,{animation:true,targetBody:{left:-20,right:-10,top:550,bottom:570}}),null);
 assert.equal(kernel.readSakuraBishaHit(pack,frames.find(s=>s.frame===620),{animation:true,targetBody:body(heavy)}),null);
});
test("source bs1/bs actual wall, Qi, ordinary fly and front/rear defense boundaries",async()=>{
 const {stockHitEffectFreezeFrames}=await import("../core/stock-hit-effect-freeze.mjs");
 const {beginStockSakuraBishaVictim,stepNarutoZhao3Victim}=await import("../core/stock-naruto-zhao3-victim.mjs");
 const {XIANSHI_STAGE}=await import("../core/xianshi-stage.mjs");
 let s=kernel.beginSakuraGroundBisha(pack,seed(1),{action:"bisha"},{enabled:true});
 while(s.frame!==588)s=kernel.stepSakuraGroundBisha(pack,s,{worldRan:!s.casterOnly,animation:true});
 const checker=pack.marker(s,"checker");
 s=kernel.stepSakuraGroundBisha(pack,s,{targetBody:{left:checker.left-30,right:checker.right+30,top:checker.top,bottom:checker.bottom}});
 s=kernel.stepSakuraGroundBisha(pack,s,{animation:true});
 const target={id:"ichigo",actorSymbol:642,slot:"p1",alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,frame:1,cachedBodyFrame:1,x:s.x+20,y:570,
   facing:1,isTouchSide:true,hp:500,qi:7,energy:100,energyMax:100};
 const light=kernel.readSakuraBishaHit(pack,s,{animation:true,targetBody:pack.marker(s,"bs1")}).hitVO;
 const ordinary=kernel.readSakuraBishaContactOutcome(s,target,light);
 assert.deepEqual([ordinary.hpAfter,ordinary.victimQi,ordinary.ownerQi,ordinary.gap,ordinary.hold,ordinary.freeze],[470,2.4,0,4,18,3]);
 assert.equal(Math.abs(ordinary.recoil.x),0);assert.equal(ordinary.recoil.dampingX,.8999999999999999);
 const contact=(v,vo,o)=>({kind:"hit",sourceAction:"sakura-bisha",attacker:"p2",target:"p1",hitVO:vo,id:vo.id,hpBefore:v.hp,hpAfter:o.hpAfter,hurtVelocity:o.hurtVelocity});
 let v=beginStockSakuraBishaVictim(target,contact(target,light,ordinary));
 assert.equal(v.actionState,21);assert.equal(v.currentHurtDamage,30);assert.equal(v.hitGap,4);
 for(let i=0;i<3;i++)v=stepNarutoZhao3Victim(v,{animation:true,stage:XIANSHI_STAGE});
 assert.equal(v.hitGap,1);assert.equal(v.isAllowBeHit,false);
 v=stepNarutoZhao3Victim(v,{animation:true,stage:XIANSHI_STAGE});
 assert.equal(v.hitGap,0);assert.equal(v.isAllowBeHit,true);assert.equal(v.active,"zhao3-hurt");
 const second=kernel.readSakuraBishaContactOutcome(s,v,light);
 const v2=beginStockSakuraBishaVictim(v,contact(v,light,second));
 assert(v2&&v2.currentHurtDamage===60&&v2.hp===440,"Repeated actual VO after the original gap; not one hit per cast");
 while(s.frame!==616)s=kernel.stepSakuraGroundBisha(pack,s,{animation:true});
 const big=kernel.readSakuraBishaHit(pack,s,{animation:true,targetBody:pack.marker(s,"bs")}).hitVO,heavy=kernel.readSakuraBishaContactOutcome(s,{...target,x:s.x+20},big);
 assert.deepEqual([heavy.hpAfter,heavy.victimQi,heavy.ownerQi,heavy.freeze,heavy.hurtVelocity.x,heavy.hurtVelocity.y],[300,16,0,24,10,-10]);
 assert(Math.abs(heavy.recoil.x+14)<1e-8);assert.equal(heavy.recoil.dampingX,.8999999999999999);
 assert.equal(kernel.readSakuraBishaContactOutcome(s,{...target,isTouchSide:false},big).recoil,null);
 const fly=beginStockSakuraBishaVictim(target,contact(target,big,heavy));assert(fly&&fly.actionState===22&&fly.zhao3Victim.flyLeft===15);
 assert.equal(stockHitEffectFreezeFrames(big.hitType),24);
 assert.equal(beginStockSakuraBishaVictim({...target,hp:190},contact({...target,hp:190},big,{...heavy,hpAfter:0})),null);
 const guard={...target,active:"guard",defenseActive:true,facing:-1,x:s.x+20};
 const block=kernel.readSakuraBishaContactOutcome(s,guard,light),front=kernel.readSakuraBishaContactOutcome(s,{...guard,energy:90},big),broken=kernel.readSakuraBishaContactOutcome(s,{...guard,energy:89},big);
 assert.deepEqual([block.kind,block.chip,block.energyCost,block.hold,block.gap,block.freeze],["block",1.5,6,6,4,3]);
 assert.deepEqual([front.kind,front.hpAfter,front.energyCost,front.energyAfter,front.gap],["block",490,90,0,8]);
 assert.deepEqual([broken.kind,broken.hpAfter,broken.extraChip,broken.energyAfter,broken.hold,broken.gap,broken.freeze],["break",470,20,0,42,10,30]);
 const rear=kernel.readSakuraBishaContactOutcome(s,{...guard,facing:1},big);assert.equal(rear.kind,"hit");
});

test("original final bs lethal grounded warm #642: exact source fly and dead F814, no living recovery",async()=>{
 const victim=await import("../core/stock-naruto-zhao3-victim.mjs");
 const host=await import("../core/stock-arcade-sakura-bisha-host.mjs");
 const {XIANSHI_STAGE}=await import("../core/xianshi-stage.mjs");
 const a={id:"ichigo",actorSymbol:642,slot:"p1",alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:true,
  active:"zhao3-hurt",actionState:21,frame:781,cachedBodyFrame:781,hitGap:0,isAllowBeHit:true,allowLoseHP:true,currentHurtDamage:90,
  x:10,y:570,facing:1,hp:190,qi:64.8,energy:100,energyMax:100};
 const vo={id:"bs",power:200,hitType:5,hitx:10,hity:-4,hurtTime:0,hurtType:1,isBreakDef:true};
 const h={kind:"ko",sourceAction:"sakura-bisha",id:"bs",attacker:"p2",target:"p1",frame:616,hpBefore:190,hpAfter:0,
  hitVO:vo,hurtVelocity:{x:-10,y:-10}};
 let v=victim.beginStockSakuraBishaFatalVictim(a,h);
 assert(v&&v.hp===0&&!v.alive&&v.allowLoseHP===false&&v.actionState===22&&v.frame===777&&v.hitGap===4&&v.currentHurtDamage===290);
 assert.equal(v.qi,80.8);assert.deepEqual(v.zhao3Events,[]);
 assert.equal(victim.beginStockSakuraBishaVictim(a,h),null);
 for(const [actor,hit] of [[{...a,hp:220},h],[a,{...h,frame:615}],[a,{...h,hpAfter:1}],[a,{...h,hitVO:{...vo,power:199}}],[a,{...h,hurtVelocity:{x:-10,y:-4}}],[{...a,alive:false},h],[{...a,allowLoseHP:false},h]]){
   assert.equal(victim.beginStockSakuraBishaFatalVictim(actor,hit),null);
 }
 assert.equal(host.ownsArcadeSakuraBishaFatal({actor:v,hit:h}),false);
 const frames=new Set([v.frame]),events=[];
 for(let i=0;i<300&&v.actionState!==30;i++){v=victim.stepNarutoZhao3Victim(v,{animation:i%4===3,speedPlus:.25,stage:XIANSHI_STAGE});frames.add(v.frame);events.push(...v.zhao3Events);}
 assert.equal(v.actionState,30);assert.equal(v.frame,814);assert.equal(v.hp,0);assert(!v.alive);
 assert(frames.has(790)&&frames.has(795)&&frames.has(805)&&frames.has(814));assert(!frames.has(823));
 assert.deepEqual(events.filter(e=>e.type.includes("floor")).map(e=>[e.symbol,e.soundId]),[[543,16],[261,22]]);
});
