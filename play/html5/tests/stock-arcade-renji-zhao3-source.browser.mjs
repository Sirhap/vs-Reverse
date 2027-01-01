import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage(),root=new URL("core/",url).href;
 await page.goto(new URL("assets/stock-renji-ground-u/manifest.json",url).href);
 const result=await page.evaluate(async root=>{
  const [src,source,naruto,missions,stage,local,narutoJ]=await Promise.all(["original-stock-renji.mjs","stock-arcade-renji-zhao3.mjs","stock-arcade-naruto-player.mjs","stock-arcade-mission.mjs","xianshi-stage.mjs","local-duel-actors.mjs","stock-naruto-j.mjs"].map(f=>import(root+f)));
  const j1=await src.loadOriginalRenjiFirstJ(),j23=await src.loadOriginalRenjiJ23({firstJ:j1}),pack=await src.loadOriginalRenjiGroundU({j23});
  if(!pack)throw Error("original signed #696 pack refused");
  const catalog=await missions.decodeOriginalArcadeMission(new Uint8Array(await (await fetch(new URL("../assets/stock-arcade/mission.json",root))).arrayBuffer()));
  // Pure component uses a genuine existing Naruto source actor, not a
  // fabricated R2 winner/loading receipt. The production factory separately
  // requires the real opposite-winner second-stage receipt and actor lane.
  const mission=missions.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>0);
  // The common first-form actor step is also what the formal Naruto
  // wrapper consumes for ordinary hurt. This component intentionally lacks
  // the actual R2 mission/lane, so run the genuine shared step and reissue
  // its result via the signed existing actor; do not fake the opponent id.
  const localStep=local.makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"]}});
  const tickNaruto=(a,b,keys,ctx)=>{const next=localStep(a,b,keys,ctx),allowed=next.active==="hurt"?next.hitGap===0:next.canBeHit!==false;
   return naruto.retainArcadeNarutoGauges(a,mission,{...next,canBeHit:allowed,isAllowBeHit:allowed});};
  const worldStage=stage.XIANSHI_STAGE,camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}},options={mode:20,arcadeMission:mission,stage:worldStage,camera,actionEnabled:true};
  const targetOwners=new WeakSet(),owner=(a,values={})=>{const v=Object.freeze({...a,...values});targetOwners.add(v);return v;};
  const media=[],c=document.createElement("canvas");c.width=800;c.height=600;const draw=c.getContext("2d"),cases=[];
  const hook=source.createRenjiZhao3Source({pack,mission,stage:worldStage,ownsActor:a=>targetOwners.has(a),retainActor:(a,v)=>targetOwners.has(a)?owner(a,v):null,
   ownsVictim:a=>naruto.isArcadeNarutoPlayer(a,mission),victimBody:a=>naruto.readArcadeNarutoPlayerBody(a,mission),
   victimAttack:a=>naruto.readArcadeNarutoPlayerJ(a,mission),retainVictim:(a,v)=>naruto.retainArcadeNarutoGauges(a,mission,v),play:(buffer,frame)=>media.push({buffer,frame})});
  if(!hook)throw Error("source adapter refused authentic Renji pack");
  for(const facing of [-1,1]){
   let r=owner({id:"renji",slot:"p2",actorSymbol:696,x:480,y:worldStage.playerBottom,renderX:480,renderY:worldStage.playerBottom,facing,pose:"idle",active:"move",actionState:0,frame:1,cachedBodyFrame:1,
    vecX:0,vecY:0,qi:0,attackRate:1,energy:0,energyOverLoad:true,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,canBeHit:true,isAllowBeHit:true,hitGap:0,hp:1000,heavy:3,isFighter:true}),
    n=naruto.beginArcadeNarutoPlayer(mission,{slot:"p1",x:480+87*facing,y:worldStage.playerBottom,facing:-facing},500);
   const frames=[],hits=[],grants=[],cueStart=media.length;let ink=false,warmCounter=null,duplicate=false;
   const invalid=[hook.enter({...r},{action:"zhao3"},{...options,animation:false}),hook.enter(r,{action:"zhao1"},{...options,animation:false}),hook.enter(r,{action:"zhao3"},{...options,actionEnabled:false,animation:false})];
   const first=hook.enter(r,{action:"zhao3"},{...options,animation:false});if(!first?.actor)throw Error("source entry refused");
   r=first.actor;frames.push(r.frame);
   for(let tick=2;tick<200;tick++){
    const ctx={...options,tick,outerTick:tick,animation:tick%2===0};
    const player=tickNaruto(n,r,{},ctx);if(!player)throw Error("source player refused");n=player;
    const step=hook.step(r,{action:"idle"},ctx);if(!step?.actor||step.boundary)throw Error(step?.boundary??"source step refused");r=step.actor;
    if(r.active==="move")break;
    if(ctx.animation)frames.push(r.frame);
    if([381,401,410,411,413,418].includes(r.frame)&&ctx.animation)grants.push([r.frame,r.actionState,...Object.values(hook.grants(r))]);
    if(r.frame===383&&ctx.animation){
     draw.clearRect(0,0,800,600);if(!hook.draw(draw,r))throw Error("source actor draw refused");
     ink=draw.getImageData(0,0,800,600).data.some((x,i)=>i%4===3&&x>0);
     warmCounter=hook.body(r);
    }
    const s=hook.sample(r,n,ctx);
    if(s?.boundary)throw Error(s.boundary);
    if(s){
     const oldR=r,oldN=n,next=hook.apply(s,r,n);if(!next)throw Error("source contact refused");
     r=next.actor;n=next.victim;hits.push([s.frame,s.hitVO.id,s.hitVO.power,s.hitVO.hitType,s.hpBefore,s.hpAfter,s.hurtVelocity.x,s.hurtVelocity.y,next.freeze]);
     duplicate=duplicate||hook.apply(s,oldR,oldN)===null;
    }
   }
   // Victim naturally resumes ordinary F1 after the last source hurt.
   for(let j=200;j<240&&n.active!=="move";j++){const k=tickNaruto(n,r,{},{...options,tick:j,outerTick:j,animation:j%2===0});if(!k)throw Error("victim source recovery");n=k;}
   cases.push({facing,frames,hits,grants,ink,warmCounter,duplicate,invalid,final:[r.frame,r.active,r.qi,r.energy,r.energyOverLoad,n.hp,n.qi,n.frame],
    sounds:media.slice(cueStart).map(({frame,buffer:b})=>[frame,b.sampleRate,b.numberOfChannels,b.length,b.getChannelData(0).some(x=>x!==0)])});
  }
  // Exact source-counter geometry from a genuine ordinary P1 J1. At
  // #696 F380–382 the outward HitVO is not active, but the body is.
  const e=owner({id:"renji",slot:"p2",actorSymbol:696,x:480,y:worldStage.playerBottom,renderX:480,renderY:worldStage.playerBottom,facing:-1,pose:"idle",active:"move",actionState:0,frame:1,cachedBodyFrame:1,
    vecX:0,vecY:0,qi:0,attackRate:1,energy:0,energyOverLoad:true,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,canBeHit:true,isAllowBeHit:true,hitGap:0,hp:1000,heavy:3,isFighter:true});
  let r=hook.enter(e,{action:"zhao3"},{...options,animation:false}).actor,
   n=naruto.beginArcadeNarutoPlayer(mission,{slot:"p1",x:460,y:worldStage.playerBottom,facing:1},500);
  r=hook.step(r,{action:"idle"},{...options,animation:true}).actor;
  let counter=null;
  // Advance the ordinary P1 source while the Renji start holds its genuine
  // warmed F381 (before outgoing F383). Pure separate callback fixture,
  // not a simultaneous fight claim or a fabricated cached frame.
  for(let tick=1;tick<100&&!counter;tick++){
   const ctx={...options,tick,outerTick:tick,animation:tick%2===0};
   n=tickNaruto(n,r,tick===1?{attack:true}:{},ctx);
   counter=hook.sampleOpposing(r,n,ctx);
  }
  if(!counter)throw Error("actual source counter failed");
  let t=1;
  while(r.frame<383)r=hook.step(r,{action:"idle"},{...options,tick:++t,animation:true}).actor;
  // Genuine current source positions; separate component low-HP and cold
  // eligibility boundaries, not an injected gameplay damage or KO result.
  const low=naruto.retainArcadeNarutoGauges(n,mission,{hp:20,active:"move",pose:"idle",frame:1,cachedBodyFrame:1,actionState:0,grounded:true,inAir:false,y:worldStage.playerBottom,isTouchBottom:true});
  const lowHit=hook.sample(r,low,{...options,animation:true});
  const cold=naruto.retainArcadeNarutoGauges(low,mission,{hp:500,cachedBodyFrame:null});
  const fake=owner(r,{renjiGroundU:{...r.renjiGroundU}});
  const wrongScope=hook.sample(r,n,{...options,animation:true,mode:22});
  const coldDenied=hook.sample(r,cold,{...options,animation:true})===null;
  const fakeDenied=!hook.owns(fake)&&hook.body(fake)===null&&hook.step(fake,{action:"idle"},{...options,animation:true})===null;
  const noProduction= !source.ownsArcadeRenjiZhao3Actor(r,{resources:{},receipts:{}})&&source.readArcadeRenjiZhao3Body(r,{resources:{},receipts:{}})===null;
  const interrupted=owner(r,{active:"hurt",pose:"hurt",frame:1035});
  const interruptedDenied=!hook.owns(interrupted)&&hook.sample(interrupted,n,{...options,animation:true})===null;
  let s=r;
  while(s.frame<401)s=hook.step(s,{action:"idle"},{...options,tick:++t,animation:true}).actor;
  const bisha=hook.step(owner(s,{qi:100}),{action:"bisha"},{...options,animation:true});
  const bishaPoor=hook.step(s,{action:"bisha"},{...options,animation:false});
  while(s.frame<413)s=hook.step(s,{action:"idle"},{...options,tick:++t,animation:true}).actor;
  const dash=hook.step(owner(s,{energy:20}),{action:"dash"},{...options,animation:true}),jump=hook.step(s,{action:"jump"},{...options,animation:true});
  const dashPoor=hook.step(s,{action:"dash"},{...options,animation:false});
  const pause=hook.step(s,{action:"jump"},{...options,worldRan:false,animation:true});
  const walked=owner(e,{pose:"walk",frame:10,cachedBodyFrame:10,vecX:-8,facing:-1});
  const walk=hook.enter(walked,{action:"zhao3"},{...options,animation:false}).actor;
  const extra={counter:[counter.frame,counter.hitVO.id,counter.hitVO.power,counter.hitVO.hitType],
   lowBoundary:lowHit?.boundary??null,coldDenied,fakeDenied,noProduction,interruptedDenied,wrongScope,
   follow:[bisha?.boundary,dash?.boundary,jump?.boundary],
   unpayable:[bishaPoor?.boundary??null,bishaPoor?.actor?.frame,dashPoor?.boundary??null,dashPoor?.actor?.frame,pause?.actor===s],walk:[walk.x,walk.vecX,walk.frame]};
  const denied=source.createArcadeRenjiZhao3({resources:{mission,p2:{stageTwo:{renjiU:pack}},map:{stage:worldStage}},receipts:{},lane:{},play:()=>{}})===null;
  pack.dispose();j23.dispose();j1.dispose();
  return {cases,denied,extra};
 },root);
 console.log(JSON.stringify(result));
 assert(result.denied);
 assert.deepEqual(result.extra,{counter:[132,"k1",20,2],lowBoundary:"r2-renji-zhao3-contact",coldDenied:true,fakeDenied:true,noProduction:true,interruptedDenied:true,wrongScope:null,
  follow:["r2-renji-zhao3-followup:bisha","r2-renji-zhao3-followup:dash","r2-renji-zhao3-followup:jump"],unpayable:[null,401,null,413,true],walk:[476,0,380]});
 for(const c of result.cases){
  assert.deepEqual(c.invalid,[null,null,null]);
  assert.deepEqual(c.frames,Array.from({length:39},(_,i)=>380+i));
  assert(c.ink&&c.warmCounter&&c.duplicate);
  assert.deepEqual(c.hits.map(x=>x.slice(0,4)),Array.from({length:7},(_,i)=>[383+4*i,"zh3",20,1]));
  for(const [i,h] of c.hits.entries())assert.deepEqual(h.slice(4),[500-i*20,480-i*20,2*c.facing,0,3]);
  assert.deepEqual(c.final.slice(0,2),[1,"move"]);assert(Math.abs(c.final[2]-28.8)<1e-9);assert.deepEqual(c.final.slice(3,6),[0,true,360]);assert(Math.abs(c.final[6]-11.2)<1e-9&&c.final[7]===1);
  assert.deepEqual(c.sounds,[[381,44100,2,59904,true],...[383,391,397,405].map(f=>[f,44100,1,2778,true])]);
  assert.deepEqual(c.grants,[[381,11,false,false,false],[401,11,true,false,false],[410,11,true,false,false],[411,40,false,false,false],[413,40,false,true,true],[418,40,false,true,true]]);
 }
}finally{await browser.close();}
