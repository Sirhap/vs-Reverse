import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-sasuke-super-branch.mjs",root).href);
 const victimId=process.env.BVN_TEAM_SOURCE_VICTIM==="renji"?"renji":"lee";
 const rows=await p.evaluate(async victimId=>{
  const M=await import(location.href),{loadOriginalSasukeSuperEntry:E}=await import("./original-stock-sasuke-super-entry.mjs"),
    {loadOriginalSasukeSuperSuccess:S}=await import("./original-stock-sasuke-super-success.mjs"),{loadOriginalSasukeSuperHuo:H}=await import("./original-stock-sasuke-super-huo.mjs");
  const {loadOriginalLeeEncounter,loadOriginalLeeMotion}=await import("./original-stock-lee.mjs"),{loadOriginalRenjiReactions,loadOriginalRenjiMotion}=await import("./original-stock-renji.mjs");
  const lee=victimId==="lee",getEncounter=lee?loadOriginalLeeEncounter:loadOriginalRenjiReactions,getMotion=lee?loadOriginalLeeMotion:loadOriginalRenjiMotion;
  const {beginStockLeeSuperChainHurt,beginStockRenjiSuperChainHurt,stepSasukeXzJ4Hurt:stepOrdinary}=await import("./stock-sasuke-xz-j4-hurt.mjs"),
    {beginStockLeeSuperHeavyVictim,beginStockRenjiSuperHeavyVictim,stepNarutoZhao3Victim:stepHeavy,releaseNarutoZhao3HurtResume:release}=await import("./stock-naruto-zhao3-victim.mjs");
  const ordinary=lee?beginStockLeeSuperChainHurt:beginStockRenjiSuperChainHurt,heavy=lee?beginStockLeeSuperHeavyVictim:beginStockRenjiSuperHeavyVictim;
  const {createLocalStockActor}=await import("./local-duel-actors.mjs"),{createBattleCamera,stepBattleCamera}=await import("./game-camera.mjs"),{XIANSHI_STAGE:stage,resolveStagePosition}=await import("./xianshi-stage.mjs");
  const [superEntry,superSuccess,superHuo,reactions,motion]=await Promise.all([E(),S(),H(),getEncounter(),getMotion()]);
  if(!superEntry||!superSuccess||!superHuo||!reactions||!motion)throw Error("missing source");
  const e={superEntry,superSuccess,superHuo},rows=[],ctx=new OffscreenCanvas(800,600).getContext("2d");
  for(const dir of [-1,1])for(const gap of [45,60,75]){
   let actor={...createLocalStockActor("sasuke",{slot:"p2",x:430,y:570,facing:dir}),qi:300},v={...createLocalStockActor(victimId,{slot:"p1",x:430+gap*dir,y:570,facing:-dir}),hp:1000};
   let s=M.enterSasukeSuper(e,actor,{super:true,down:true}),shot=null,receipt=null,freeze=0,world=0,down=new Set(),frames=new Set(),contacts=[],floor=[],castFrames=[];
   let camera=createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom});
   const body=()=>v.cachedBodyFrame===v.frame?(v.active==="hurt"||v.active==="zhao3-fly"?reactions:motion).bodyArea(v.frame,v.x,v.y,v.facing):null;
   function apply(h,owner,detached=false){
    if(!h)return;
    const vo=h.hitVO,hit={...h,kind:"hit",attacker:"p2",target:"p1",hpBefore:v.hp,hpAfter:v.hp-vo.power,
      ...(detached?{detachedSymbol:401}:{}),hurtVelocity:{x:vo.hitx*owner.facing,y:vo.hity<=0&&v.inAir?vo.hity-3:vo.hity<0?vo.hity-6:vo.hity}};
    if(v.hp<=vo.power)throw Error("source fixture nonlethal");
    const n=detached?heavy(reactions,v,hit):ordinary(reactions,v,hit);
    if(!n||ordinary({...reactions},v,hit)||heavy({...reactions},v,hit))throw Error("invalid source victim contact");
    if(vo.id==="cbs1"){receipt=M.acceptSasukeSuperHit(e,s,h,hit);if(!receipt||M.acceptSasukeSuperHit(e,s,{...h},hit))throw Error("source branch ownership");}
    v=n;contacts.push([vo.id,h.sourceFrame,hit.hpAfter,hit.hurtVelocity.y]);freeze=[6,7,9].includes(vo.hitType)?24:3;
   }
   for(let outer=0;outer<650;outer++){
    if(s.casterOnly){s=M.stepSasukeSuper(e,s,{animation:outer%2===1,worldRan:false});continue;}
    if(freeze>0){freeze--;continue;}
    const animation=++world%2===1;
    camera=stepBattleCamera(camera,v,actor);
    if(v.zhao3Victim){
     v=stepHeavy(v,{animation,camera,stage,dashJump:true});
     if(v.zhao3Victim?.phase==="down")down.add(v.zhao3Victim.age);
     floor.push(...v.zhao3Events.filter(x=>x.type.endsWith("floor")).map(x=>x.soundId));v=release(v,animation);
    }else if(v.xzAirHurt)v=stepOrdinary(v,{animation,camera,stage});
    if(s.pose!=="idle"){
     const fixed=resolveStagePosition({...actor,...s,isFighter:true},{stage,camera});
     s=M.stepSasukeSuper(e,s,{animation,x:fixed.x,y:fixed.y,target:v,hurtReceipt:v.xzAirHurt?receipt:null});
     actor={...actor,...s,grounded:!fixed.inAir,inAir:fixed.inAir};castFrames.push(s.frame);
     if(s.fire)shot=s.fire;
    }
    if(shot){shot=M.stepSasukeSuperFire(e,shot,{animation});if(shot.removed)shot=null;}
    if(animation&&v.alive&&v.canBeHit!==false&&v.isAllowBeHit!==false&&!(v.hitGap>0)){
     if(s.pose!=="idle"&&!s.casterOnly)apply(M.sampleSasukeSuper(e,s,body(),v.slot),s);
     if(shot&&v.canBeHit!==false&&v.isAllowBeHit!==false)apply(M.sampleSasukeSuperFire(e,shot,body(),v.slot),shot,true);
    }
    if(v.frame!==1){frames.add(v.frame);if(!(v.active==="hurt"||v.active==="zhao3-fly"?reactions:motion).draw(ctx,v.frame,v.x,v.y,v.facing,Math.max(0,(v.childFrame??1)-1)))throw Error("missing Lee frame "+v.frame);}
    if(s.pose==="idle"&&!shot&&v.active==="move"&&world>60)break;
   }
   rows.push({dir,gap,contacts,branch:castFrames.includes(684),frames:[...frames],down:down.size,floor,hp:v.hp,final:v.frame});
  }
  for(const p of [superEntry,superSuccess,superHuo,reactions,motion])p.dispose();
  return rows;
 },victimId);
 console.log(JSON.stringify(rows));
 // Source branch and at least one actual heavy child contact in each direction.
 for(const dir of [-1,1]){
  const hits=rows.filter(r=>r.dir===dir&&r.branch&&r.contacts.some(h=>h[0]==="cbs"));
  assert(hits.length>0);
  for(const r of hits){assert.equal(r.down,30);assert.deepEqual(r.floor,[19]);assert(!r.frames.includes(victimId==="lee"?1015:1063));assert(r.frames.includes(victimId==="lee"?1024:1072)&&r.frames.includes(victimId==="lee"?1037:1088));assert.equal(r.final,1);}
 }
}finally{await browser.close();}
