import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/local-stock-garra-runtime.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const {createLocalStockGarraRuntime}=await import("./local-stock-garra-runtime.mjs"),
        {loadOriginalGarraAssist}=await import("./original-garra-assist.mjs"),
        {loadOriginalGarraAudio}=await import("./original-garra-audio.mjs"),
        {loadOriginalGarraHitAudio}=await import("./original-garra-hit-audio.mjs"),
        {loadOriginalGarraEffects,readOriginalGarraEffectFrame}=await import("./original-garra-effects.mjs"),
        {loadOriginalKonEffects,readOriginalKonEffectFrame}=await import("./original-kon-effects.mjs"),
        {createStockGarraHitAudio}=await import("./stock-garra-hit-audio.mjs"),
        {createLocalStockActor}=await import("./local-duel-actors.mjs"),
        {createLocalNarutoGroundBisha}=await import("./local-naruto-ground-bisha.mjs"),
        {loadOriginalNarutoGroundBisha}=await import("./original-naruto-ground-bisha.mjs"),
        {createBattleCamera}=await import("./game-camera.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [art,audioPack,hit,effects,common,pack]=await Promise.all([loadOriginalGarraAssist(),loadOriginalGarraAudio(),loadOriginalGarraHitAudio(),loadOriginalGarraEffects(),loadOriginalKonEffects(),loadOriginalNarutoGroundBisha()]);
  const garra=createLocalStockGarraRuntime({art,audioPack,hitAudio:createStockGarraHitAudio(hit),visual:{read(kind,age){
    return kind==="flash"?readOriginalKonEffectFrame(common,"flash",age):readOriginalGarraEffectFrame(effects,kind==="portal"?"naruto-portal":"hit-type5",age);
  }},independent:true});
  const p1=createLocalStockActor("ichigo",{x:360,y:570,facing:1,slot:"p1"}),p2=createLocalStockActor("naruto",{x:510,y:570,facing:-1,slot:"p2"});
  const pair={p1,p2,contacts:[]},normal={animation:true,actionEnabled:true};
  const drive=keys=>{if(!garra.beforeWorld(normal,pair))garra.beforeContacts(pair,normal,keys);};
  const initial=garra.witness();drive({assist:true});const summon=garra.witness();
  for(let i=0;i<100&&!garra.witness().child?.active;i++)drive({});
  const active=garra.witness();
  // Component explicit contract: meter-only callback never renders active
  // assistant/child/effects, even if an accidental caller has them.
  garra.advanceOwnerMeter(false);const held=garra.witness();
  garra.advanceOwnerMeter(true);const meterOnly=garra.witness();
  for(let i=0;i<100&&(garra.witness().visible||garra.witness().child?.active);i++)drive({});
  const retired=garra.witness();
  // Signed representative Bisha source clock with component fixture.
  // This checks exact F615–638 caster ownership, not a natural CPU roll.
  const lane=createLocalNarutoGroundBisha(pack);
  const camera=createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom});
  let caster={...p2,qi:100};
  const ctx=(animation,actionEnabled=true)=>({mode:22,animation,actionEnabled,camera,stage});
  for(let i=0;i<8&&!caster.bishaState?.casterOnly;i++)caster=lane.step(caster,p1,i===0?{bisha:true}:{},ctx(i%2===0));
  if(!caster.bishaState?.casterOnly)throw Error("expected signed F615 entry");
  const rows=[];
  for(let i=0;caster.bishaState?.casterOnly&&i<60;i++){
   const animation=i%2===1;
   caster=lane.step(caster,p1,{},ctx(animation,false));
   garra.advanceOwnerMeter(animation);
   const w=garra.witness();
   rows.push({frame:caster.frame,animation,fzqi:w.fzqi,visible:w.visible,child:w.child,events:w.events,visualEffects:w.visualEffects});
  }
  const beforeCap=garra.witness().fzqi;
  for(let i=0;i<700;i++)garra.advanceOwnerMeter(true);
  const cap=garra.witness().fzqi;
  garra.destroy();pack.dispose();
  return {initial:initial.fzqi,summon:{fzqi:summon.fzqi,frame:summon.frame},active,held,meterOnly,retired,rows,beforeCap,cap};
 });
 const {active,held,meterOnly,retired,rows,beforeCap}=result;
 console.log(JSON.stringify({initial:result.initial,summon:result.summon,active:{frame:active.frame,child:active.child?.frame,fzqi:active.fzqi},held:held.fzqi,meterOnly:meterOnly.fzqi,retired:{frame:retired.frame,child:retired.child?.frame,fzqi:retired.fzqi},first:rows[0],last:rows.at(-1),beforeCap,cap:result.cap}));
 const eq=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
 assert.equal(result.initial,100);assert(result.summon.fzqi<1);assert(active.visible&&active.child.active);
 assert.deepEqual(held,active);eq(meterOnly.fzqi,active.fzqi+.2);
 assert.deepEqual({...meterOnly,fzqi:active.fzqi},active);
 assert.equal(retired.frame,84);assert.equal(retired.visible,false);assert.equal(retired.child.active,false);assert(retired.fzqi<30);
 assert.equal(rows.length,46);assert.equal(rows[0].frame,615);assert.equal(rows.at(-1).frame,638);
 let expected=retired.fzqi;
 for(const r of rows){
  if(r.animation)expected+=.2;
  eq(r.fzqi,expected);assert.equal(r.visible,false);assert.deepEqual(r.child,retired.child);
  assert.deepEqual(r.events,retired.events);assert.deepEqual(r.visualEffects,retired.visualEffects);
 }
 eq(beforeCap-retired.fzqi,4.6);assert.equal(result.cap,100);
}finally{await b.close();}
