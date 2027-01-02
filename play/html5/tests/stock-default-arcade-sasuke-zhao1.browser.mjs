// Controlled legal same-facing ordinary Sasuke neutral U, original menu LIFE50/TIME30/COM1.
// No actor, HP, storage, timer or mission mutation; not the natural random trace.

import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {readArcadeCandidateNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const sj3LateWall=process.env.BVN_SASUKE_J3_LATEWALL_REPLAY==="1";
const zhao3LeftWalkTrial=process.env.BVN_SASUKE_ZHAO3_LEFTWALK_REPLAY==="1",zhao3WalkTrial=process.env.BVN_SASUKE_ZHAO3_WALK_REPLAY==="1",upperJSameFacing=process.env.BVN_SASUKE_UPPER_J_SAMEFACE_REPLAY==="1",zhao3Trial=zhao3LeftWalkTrial||zhao3WalkTrial||process.env.BVN_SASUKE_ZHAO3_REPLAY==="1",sasukeBishaFatal=process.env.BVN_SASUKE_GROUND_BISHA_FATAL_REPLAY==="1",sasukeBishaHeavy=process.env.BVN_SASUKE_GROUND_BISHA_HEAVY_REPLAY==="1",sasukeBishaTrial=sasukeBishaFatal||sasukeBishaHeavy||process.env.BVN_SASUKE_GROUND_BISHA_REPLAY==="1",upperJOpen=process.env.BVN_SASUKE_UPPER_J_OPEN_REPLAY==="1",upperJHeavy=upperJSameFacing||upperJOpen||process.env.BVN_SASUKE_UPPER_J_HEAVY_REPLAY==="1",upperJ=upperJHeavy||process.env.BVN_SASUKE_UPPER_J_REPLAY==="1",sj3SameFacing=process.env.BVN_SASUKE_J3_SAMEFACE_REPLAY==="1",sj3Wall=sj3LateWall||process.env.BVN_SASUKE_J3_WALL_REPLAY==="1",sj3=sj3SameFacing||sj3Wall||process.env.BVN_SASUKE_J3_REPLAY==="1",j3=process.env.BVN_SAKURA_J3_REPLAY==="1",j2=sj3||!j3&&process.env.BVN_SASUKE_J2_REPLAY==="1",opponent=j3?"sakura":"sasuke";
const reportPath=j3?process.env.BVN_ARCADE_SAKURA_J3_REPORT:process.env.BVN_ARCADE_SASUKE_U_REPORT;
const save=async value=>{if(reportPath)await writeFile(reportPath,JSON.stringify(value,null,2)+"\n");console.log(JSON.stringify(value));};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const p=await context.newPage(),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));
 await context.route("**/*",r=>{
   if(new URL(r.request().url()).origin===url.origin)return r.continue();
   external.push(r.request().url());return r.abort();
 });
 const lines=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n");
 const skillLine=lines.findIndex(l=>l.includes('for(const k of available)if(sample(k,'))+1,superLine=lines.findIndex(l=>l.includes('if(sample(k,threshold)&&target.isAllowBeHit'))+1,dashLine=lines.findIndex(l=>l.includes('const dash=sample("dash"'))+1,attackLine=lines.findIndex(l=>l.includes('sample("attack"'))+1,moveLine=lines.findIndex(l=>l.includes('const pursue=moveFrame<60||sample("move"'))+1;assert(skillLine>0&&superLine>0&&dashLine>0&&attackLine>0&&moveLine>0);
 await p.addInitScript(({skillLine,attackLine,superLine,dashLine,moveLine,range,body,bishaRange,j2,j3,sj3,sj3Wall,sj3SameFacing,sj3LateWall,upperJ,upperJOpen,upperJSameFacing,sasukeBishaTrial,sasukeBishaFatal,zhao3Trial,zhao3WalkTrial,zhao3LeftWalkTrial,opponent})=>{
  Error.stackTraceLimit=50;const native=Math.random,c={mission:0,move:0,blocked:0,skill:null,first:null,follow:null,third:null,dash:null,casts:[],bisha:null};let tick=-1,k=0,j=0;
  const rect=(r,a)=>({left:a.x+(a.facing===1?r.x:-r.x-r.width),right:a.x+(a.facing===1?r.x+r.width:-r.x),top:a.y+r.y,bottom:a.y+r.y+r.height});
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  Math.random=()=>{const stack=Error().stack??"";
   if(stack.includes("initSingle")&&!c.mission){c.mission++;return j3?.5:.9;}
   const a=window.bvnStockArcadeEvidence,g=window.bvnStockCandidateIntro?.ground;
   if(a?.phase!=="candidate-active"||a.mission?.index!==0||a.mission?.p2.fighter!==opponent||!stack.includes("sampleArcadeCandidateNeutral"))return native();
   if((sj3SameFacing||upperJSameFacing||zhao3WalkTrial)&&g&&!c.dash&&g.tick>=3&&g.tick<=5&&g.p2.facing!==g.p1.facing&&Math.abs(g.p2.x-g.p1.x)>200&&stack.includes("stock-arcade-candidate-ai.mjs:"+dashLine+":")){c.dash={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
   if(stack.includes("stock-arcade-candidate-ai.mjs:"+moveLine+":")&&!c.skill){c.move++;
    if(zhao3Trial&&c.first)return .95;
    if(sj3Wall&&!c.first&&g?.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>(sj3LateWall?118:100))return .95;
    return .04;}
   if(g&&tick!==g.tick){tick=g.tick;k=0;j=0;}
   if(sasukeBishaTrial&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+superLine+":")){j++;if(!c.bisha&&g.p2.qi>=100&&(sasukeBishaFatal?g.p1.hp>0&&g.p1.hp<=300:g.p1.hp>300)&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===-1&&g.p1.x>(sasukeBishaFatal?13:100)&&g.p2.x>g.p1.x&&j===1&&overlaps(rect(bishaRange,g.p2),rect(body,g.p1))){c.bisha={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}}
   if(stack.includes("stock-arcade-candidate-ai.mjs:"+skillLine+":")&&g&&!j2&&!j3){k++;
    const dx=g.p2.x-g.p1.x;
    if(zhao3LeftWalkTrial&&!c.skill&&c.first&&g.contacts.some(h=>h.attacker==="p2")&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=110&&g.p1.x<=230&&dx>=35&&dx<=70&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===-1&&g.p2.facing===-1&&k===3&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(zhao3WalkTrial&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=500&&g.p1.x<=900&&dx<=-30&&dx>=-85&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===1&&k===3&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(upperJSameFacing&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=500&&g.p1.x<=900&&dx<=-35&&dx>=-85&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===1&&k===1&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(zhao3Trial&&!zhao3LeftWalkTrial&&!zhao3WalkTrial&&!c.skill&&c.first&&g.contacts.some(h=>h.attacker==="p2")&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=43&&g.p1.x<=100&&dx>=24&&dx<=60&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===-1&&k===5&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(sasukeBishaTrial&&!c.bisha&&g.p2.qi<100&&g.p1.hp>300&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=120&&g.p1.x<=850&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===-1&&dx>=17&&dx<=24&&k===2&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.casts.push({tick:g.tick,p1:g.p1,p2:g.p2,roll:.001});return .001;}
    if(!upperJSameFacing&&!zhao3Trial&&!sasukeBishaTrial&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&(upperJ?g.p1.x>=(upperJOpen?65:15)&&g.p1.x<=(upperJOpen?90:40)&&dx>=16&&dx<=38&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.facing===1&&g.p2.facing===-1&&k===2:g.p1.x>=220&&dx>=55&&dx<=110&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.facing===-1&&g.p2.facing===-1&&k===2)&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}}

   if(zhao3LeftWalkTrial&&g&&!c.first&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=220&&g.p1.x<=280&&g.p2.x-g.p1.x>=16&&g.p2.x-g.p1.x<=30&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===-1&&g.p2.facing===-1){c.first={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
   if(zhao3Trial&&!zhao3LeftWalkTrial&&!zhao3WalkTrial&&g&&!c.first&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=75&&g.p1.x<=125&&g.p2.x>g.p1.x&&g.p2.x-g.p1.x>=16&&g.p2.x-g.p1.x<=43&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===-1){
     c.first={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
   }
   if(j3&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")){
    const gap=g.p2.x-g.p1.x,wall=g.p1.isTouchSide===true&&g.p1.x<=13;
    // Reproduce the naturally observed left-wall approach by real A/D/J
    // and allow only the three original AI attack lotteries. Not a combat
    // state injection, and not evidence of natural RNG.
    if(!c.first&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&wall&&gap>17&&gap<47&&g.p2.facing===-1&&["idle","walk"].includes(g.p2.pose)&&g.p2.hittable&&["idle","walk"].includes(g.p1.pose)&&g.p1.hittable&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.first={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(c.first&&!c.follow&&g.p2.pose==="j1"&&g.p2.frame>=165&&g.p2.frame<=168&&g.p1.hittable){c.follow={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(c.follow&&!c.third&&g.p2.pose==="j2"&&g.p2.frame>=189&&g.p2.frame<=191&&g.p1.hittable&&wall&&g.p1.pose==="hurt"){c.third={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
   }
   if(j2&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")){
    if(!c.first&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&(sj3SameFacing?g.p1.x>=988&&g.p1.pose==="walk"&&g.p1.facing===1&&g.p2.facing===1&&g.p2.x<g.p1.x&&g.p1.x-g.p2.x>=12&&g.p1.x-g.p2.x<=45:!sj3Wall||g.p1.x>=(sj3LateWall?82:65)&&g.p1.x<=(sj3LateWall?104:85)&&g.p1.pose==="idle"&&g.p1.facing===1&&g.p2.facing===-1&&g.p2.x>g.p1.x&&g.p2.pose==="idle")&&["idle","walk"].includes(g.p2.pose)&&g.p2.hittable&&["idle","walk"].includes(g.p1.pose)&&g.p1.hittable&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.first={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(c.first&&!c.follow&&g.p2.pose==="j1"&&g.p2.frame===(sj3SameFacing?171:sj3LateWall?171:sj3Wall?172:171)&&g.p1.hittable){c.follow={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(sj3&&c.follow&&!c.third&&g.p2.pose==="j2"&&g.p2.frame>=202&&g.p2.frame<=(sj3SameFacing?209:208)&&g.p1.hittable&&(sj3SameFacing?g.p2.frame===208&&g.p1.x>=986&&g.p1.pose==="hurt"&&g.p1.facing===1&&g.p2.facing===1:sj3Wall?g.p2.frame===(sj3LateWall?203:205)&&g.p1.x<=14&&g.p1.pose==="hurt"&&(!sj3LateWall||g.contacts.filter(h=>h.sourceAction==="sasuke-j2"&&!h.wall).length===2):g.p1.x>40&&g.p1.x<960)){c.third={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
   }
   c.blocked++;return .95;
  };Object.defineProperty(window,"__sasukeUControl",{get:()=>c});
 },{skillLine,attackLine,superLine,dashLine,moveLine,j2,j3,sj3,sj3Wall,sj3SameFacing,sj3LateWall,upperJ,upperJOpen,upperJSameFacing,sasukeBishaTrial,sasukeBishaFatal,zhao3Trial,zhao3WalkTrial,zhao3LeftWalkTrial,opponent,range:readArcadeCandidateNeutralGrant(opponent,zhao3Trial?"zhao3":upperJ||sasukeBishaTrial?"skill2":j2||j3?"attack":"zhao1").body,bishaRange:readArcadeCandidateNeutralGrant(opponent,"bisha").body,body:readStockFirstJFrame("ichigo",1).body});
 await p.addInitScript(()=>{
  const media={audio:[],fx:[],paintCount:0,p2Inputs:[],keys:[],guardPaint:[],zhaoPaint:[],zhao1Paint:[],sakuraJ1Paint:[],sakuraSkill2Paint:[],sasukeJ2Paint:[],sasukeJ3Paint:[],sakuraJ3Paint:[],sasukeUpperJPaint:[],sasukeZhao3Paint:[],sasukeShockPaint:[],sasukeShockTintPaint:[],sasukeBishaPaint:[],sasukeFacePaint:[],sasukeBishaFlashPaint:[],enhancedKoBgPaint:[]},started=new WeakMap();
  const snap=()=>{
   const a=window.bvnStockArcadeEvidence,c=window.bvnStockCandidateIntro?.ground,n=window.bvnLocalDuelEvidence?.rows?.at(-1),r=c??n;
   return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   const ret=Reflect.apply(draw,this,[im,...args]);
   if(this.canvas.id==="duel"){
    media.paintCount++;
    if(im.width===101&&im.height===649&&args.length===8){media.guardPaint.push({...snap(),source:args.slice(0,4)});if(typeof OffscreenCanvas!=="undefined"&&im instanceof OffscreenCanvas)media.sasukeShockTintPaint.push({...snap(),source:args.slice(0,4)});}
    if(im.width===78&&im.height===523&&args.length===8)media.sakuraJ3Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===230&&im.height===1827&&args.length===8)media.sasukeBishaPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===169&&im.height===120)media.sasukeFacePaint.push({...snap(),args});
    if(im.width===738&&im.height===424&&args.length===8)media.sasukeBishaFlashPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===1600&&im.height===1200&&args.length===8&&args[2]===800&&args[3]===600)media.enhancedKoBgPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===152&&im.height===1442&&args.length===8)media.sasukeZhao3Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===132&&im.height===1369&&args.length===8)media.sasukeUpperJPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===122&&im.height===449&&args.length===8)media.sasukeJ3Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===112&&im.height===511&&args.length===8)media.sasukeJ2Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===82&&im.height===1045&&args.length===8)media.zhao1Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===444&&im.height===4815&&args.length===8)media.zhaoPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===52&&im.height===205&&args.length===8)media.sakuraJ1Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===161&&im.height===1471&&args.length===8)media.sakuraSkill2Paint.push({...snap(),source:args.slice(0,4)});
    if(args.length===8&&((im.width===154&&im.height===725&&this.globalCompositeOperation==="hard-light")||(im.width===113&&im.height===1283&&this.globalCompositeOperation==="lighter")))media.sasukeShockPaint.push({...snap(),symbol:im.width===154?701:131,source:args.slice(0,4)});
    if(this.globalCompositeOperation==="lighter"&&args.length===8){
     const symbol=({"162x1135":603,"116x605":519,"59x184":662,"197x1773":651,"283x2547":507})[im.width+"x"+im.height];
     if(symbol&&media.fx.length<512)media.fx.push({...snap(),symbol,source:args.slice(0,4)});
    }
   }
   return ret;
  };
  const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(b){const r={...snap(),samples:b.length,rate:b.sampleRate,channels:b.numberOfChannels,loop:this.loop,running:this.context.state==="running",index:media.audio.length,event:"start"};media.audio.push(r);started.set(this,r);}
   return Reflect.apply(start,this,args);
  };
  AudioBufferSourceNode.prototype.stop=function(...args){
   const old=started.get(this);if(old)media.audio.push({...snap(),event:"stop",startIndex:old.index,samples:old.samples,loop:old.loop});
   return Reflect.apply(stop,this,args);
  };
  for(const type of ["keydown","keyup"])window.addEventListener(type,e=>{
   const a=window.bvnStockArcadeEvidence;if(!e.isTrusted||!["active","candidate-active"].includes(a?.phase))return;
   const r={...snap(),type,code:e.code};media.keys.push(r);
   if(/^(Arrow|Numpad)/.test(e.code))media.p2Inputs.push(r);
  },true);
  Object.defineProperty(window,"__firstNaturalMedia",{get:()=>media});
 });
 // A one-shot read-only breakpoint is used only WHEN the native stop callback
 // is reached, after all actual RNG draws and admission. Nothing is modified.
 const cdp=await context.newCDPSession(p),mod=new URL("core/stock-home-arcade-route.mjs",url).href;
 const source=await (await fetch(mod)).text(),line=source.split("\n").findIndex(r=>r.includes("onArcadeStageBuilt(dispose){releaseBattle=dispose;},onArcadeResult,onArcadeCombatBoundary(reason){"));
 assert(line>0&&source.split("\n")[line+1].includes("if(candidate)"));
 await cdp.send("Debugger.enable");
 const bp=await cdp.send("Debugger.setBreakpointByUrl",{lineNumber:line+1,url:mod});
 let sourceStop=null,observerError=null;
 cdp.on("Debugger.paused",async e=>{
  try{
   if(e.hitBreakpoints?.includes(bp.breakpointId)){
    const r=await cdp.send("Debugger.evaluateOnCallFrame",{callFrameId:e.callFrames[0].callFrameId,expression:"reason",returnByValue:true,silent:true,throwOnSideEffect:true});
    if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));
    sourceStop=r.result.value;await cdp.send("Debugger.removeBreakpoint",{breakpointId:bp.breakpointId});
   }
  }catch(e){observerError=String(e);}finally{await cdp.send("Debugger.resume").catch(()=>{});}
 });
 // Advance real native requestAnimationFrame callbacks, not the game state or
 // countdown directly. This is the existing source-level browser fixture pattern.
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
 assert((await p.goto(url.href)).ok());
 const read=(since=Number.MAX_SAFE_INTEGER)=>p.evaluate(last=>{
  const e=window.bvnLocalDuelEvidence,c=window.bvnStockCandidateIntro,a=window.bvnStockArcadeEvidence;
  return {t:window.bvnStockTitleEvidence,a,s:window.bvnCharacterSelectEvidence,
   n:e&&{scope:e.scope,mode:e.mode,scene:e.scene,playable:e.playableRematch,last:e.rows?.at(-1),
    rows:e.rows?.filter(r=>r.stage==="active"&&r.tick>last),clock:e.clockSnapshot,score:e.score,paint:e.resultPaint,gauges:e.gauges},
   c:c&&{id:c.id,finished:c.finished,playable:c.playable,hud:c.hud,music:c.music,ground:c.ground},
   notice:document.querySelector("#asset-status")?.textContent,canvas:document.querySelector("#duel")?.getAttribute("aria-label")};
 },since);
 const check=()=>{assert.deepEqual(errors,[]);if(observerError)throw Error(observerError);};
 async function wait(f,why,{step=20,limit=1800}={}){
  let r;for(let i=0;i<limit;i++){r=await read();check();if(f(r))return r;await p.clock.runFor(step);await sleep(4);}
  throw Error(why+" "+JSON.stringify({phase:r?.a?.phase,title:r?.t?.phase,notice:r?.notice,scope:r?.n?.scope,reason:r?.c?.ground?.reason??r?.n?.last?.cpu?.reason}));
 }
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r);await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=r=>{assert(r);return tap(r.x+r.width/2,r.y+r.height/2);};
 const row=async key=>mid((await read()).t.rows.find(r=>r.key===key));
 await wait(r=>r.t?.boot?.phase==="logo"||r.t?.boot?.button,"signed boot assets");
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");
 await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");
 await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");
 await tap(396,300);await wait(r=>r.t.menuInput,"menu");
 const prefs=()=>p.evaluate(()=>[localStorage.getItem("bvn33-native-fighter-life"),localStorage.getItem("bvn33-native-fight-time"),localStorage.getItem("bvn33-native-com-level")]);
 const prior=await prefs();assert.deepEqual(prior,[null,null,null]);
 await row("option");await p.clock.runFor(220);await row("option");await p.clock.runFor(1150);
 w=await read();assert.equal(w.t.settings.values.AI_level,1);assert.equal(w.t.settings.values.fightTime,60);
 assert.deepEqual(w.t.settings.rows.slice(4,6).map(r=>r.key),["fighterHP","fightTime"]);
 if(!sasukeBishaTrial||sasukeBishaFatal){
 for(let i=0;i<4;i++)await p.keyboard.press("s");
 await p.keyboard.press("a");await p.keyboard.press("s");await p.keyboard.press("a");await p.clock.runFor(32);
 w=await read();assert.deepEqual([w.t.settings.focus,w.t.settings.values.fightTime],[5,30]);
 // Exported title values intentionally omit fighterHP; the real emitted
 // settings-value event proves the UI changed it, followed by persisted APPLY.
 assert.equal(w.t.settings.events.filter(e=>e.key==="fighterHP"&&e.type==="settings-value").at(-1)?.value,.5);
 assert.deepEqual(await prefs(),prior);
 for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(32);
 }else{for(let i=0;i<9;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(32);}
 const applied=await prefs();assert.deepEqual(applied,sasukeBishaTrial&&!sasukeBishaFatal?["1","60","1"]:["0.5","30","1"]);
 await wait(r=>r.t?.titleInput,"actual APPLY returns title");await tap(396,300);await wait(r=>r.t?.menuInput,"menu after APPLY");
 await row("single");await wait(r=>r.t.section==="single"&&r.t.rows.some(x=>x.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await row("arcade");await p.clock.runFor(230);if((await read()).t.phase==="ready")await row("arcade");}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice?.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","tutorial preload retry (before any mission exists)");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);
 await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"Mode20 selection");
 await tap(40,125);await tap(40,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"original Ichigo choice");
 assert.deepEqual(w.s.fighterChoices,["ichigo"]);await tap(40,125);
 w=await wait(r=>r.a?.mission,"native mission initialization");
 const mission=w.a.mission,settings={prior,applied};
 assert.deepEqual([mission.aiLevel,mission.index,mission.p1.fighter,mission.p1.assister,mission.p2.assister,mission.map],[1,0,"ichigo","kon","sai","muyecun"]);
 assert.deepEqual(mission.enemyPool,["naruto","sakura","sasuke"]);
 assert(mission.enemyPool.includes(mission.p2.fighter));assert.equal(w.a.profile,null);assert.equal(w.a.profileSelected,false);
 const naruto=mission.p2.fighter==="naruto",activePhase=naruto?"active":"candidate-active";
 const boundary=r=>r.a?.phase?.includes("boundary")||r.a?.phase==="loading-failed"||r.a?.phase?.includes("unavailable");
 assert.equal(mission.p2.fighter,opponent);console.error("One controlled original roster draw:",mission.p2.fighter);
 w=await wait(r=>r.a?.phase===activePhase||boundary(r),"original selected opponent first opening");
 if(w.a.phase!==activePhase){
  await save({status:"BOUNDARY",settings,mission,arcade:w.a,notice:w.notice,sourceStop,reason:w.c?.ground?.reason??w.n?.last?.cpu?.reason??null,errors,external});
  process.exitCode=2;
 }else{
  assert.equal(w.a.loaded.jobs,6);
  if(naruto)assert.deepEqual([w.n.scope,w.n.mode,w.n.scene],["stock-mode20-naruto-first-stage",20,"muyecun"]);
  else assert.equal(w.c.id,mission.p2.fighter);
  let current=w,latest=null,held=null,elapsed=0,jWait=0,done=null;
  const rows=[],contacts=new Map(),inputs=[];
  const observe=g=>{if(!g?.p1||!g?.p2)return;latest=g;if(rows.at(-1)?.tick===g.tick)return;
   assert.deepEqual([g.p1.id,g.p2.id],["ichigo",opponent]);
   rows.push({tick:g.tick,round:g.round,time:g.time,freeze:g.freeze,phase:g.phase,settle:sasukeBishaFatal?g.settle:undefined,p1:g.p1,p2:g.p2,score:g.score,decision:g.decisions?.at(-1),reason:g.reason,...(j3?{heavy:g.sakuraSkill2Heavy}: sj3?{heavy:g.sasukeJ3Fx}:upperJHeavy?{shock:g.sasukeUpJShock}:sasukeBishaTrial?{bisha:g.sasukeBisha,shock:g.sasukeUpJShock}:{})});
   for(const h of g.contacts??[])contacts.set([h.round,h.tick,h.frame,h.attacker,h.target].join(":"),h);
   const land=[...contacts.values()].find(h=>h.attacker==="p2"&&h.target==="p1"&&h.sourceAction===(zhao3Trial?"sasuke-zhao3":sasukeBishaHeavy?"sasuke-bisha":upperJ?"sasuke-up-j":j3?"sakura-j3":sj3?"sasuke-j3":j2?"sasuke-j2":"sasuke-zhao1"));
   if(sasukeBishaFatal&&g.round===2&&g.phase==="battle"&&g.p1.hp===500&&g.p2.hp===500&&g.p1.frame===1&&g.p2.frame===1&&rows.some(r=>r.phase==="ko-result"&&r.p1.hp===0))done=g;
   if(!sasukeBishaFatal&&land&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.frame===1&&g.p2.frame===1&&!g.freeze)done=g;
  };
  async function update(ms){if(ms){await p.clock.runFor(ms);elapsed+=ms;}current=await read();check();observe(current.c?.ground);return current;}
  async function hold(key){if(held===key)return;if(held)await p.keyboard.up(held);held=key;if(key)await p.keyboard.down(key);inputs.push({elapsed,tick:latest?.tick,key});}
  const neutral=a=>a.hp>0&&!a.inAir&&[0,undefined].includes(a.actionState)&&["walk","idle"].includes(a.pose);
  const pulseJ=async()=>{await hold("KeyJ");await update(34);await hold(null);if(!boundary(current))await update(34);};
  try{
   await update(16);
   if(sj3SameFacing||upperJSameFacing||zhao3WalkTrial){
    for(const [key,until] of [["KeyD",366],["KeyJ",400],[null,796],["KeyA",821],[null,854],["KeyJ",888],[null,1284]]){if(boundary(current))break;await hold(key);await update(until-elapsed);}
   }
   for(let i=0;i<(sasukeBishaTrial?5200:1600)&&!done&&!boundary(current)&&!latest?.reason&&!sourceStop;i++){
    const g=latest;if(sasukeBishaTrial&&i%200===0&&g)console.error("bisha-progress",i,g.tick,g.p1.hp,g.p2.qi,g.p1.x,g.p2.x,g.p1.pose,g.p2.pose);if(!g||g.phase!=="battle"||g.freeze){await hold(null);await update(g?.freeze?16:33);continue;}
    if(jWait>0)jWait--;
    const hits=[...contacts.values()],ours=hits.filter(h=>h.attacker==="p1"),skill=zhao3Trial?g.p2.active==="sasuke-zhao3"||hits.some(h=>h.sourceAction==="sasuke-zhao3"):sasukeBishaTrial?g.p2.active==="sasuke-up-j"||g.p2.active==="sasuke-bisha":upperJ?g.p2.active==="sasuke-up-j"||hits.some(h=>h.sourceAction==="sasuke-up-j"):j3?["j1","j2","j3"].includes(g.p2.pose)||hits.some(h=>h.sourceAction==="sakura-j3"):j2?g.p2.pose==="j1"||g.p2.pose==="j2"||sj3&&g.p2.pose==="j3"||hits.some(h=>h.sourceAction==="sasuke-j2"):hits.some(h=>h.sourceAction==="sasuke-zhao1")||g.p2.active==="sasuke-zhao1";
    if((upperJSameFacing||zhao3WalkTrial)&&!skill&&ours.length>=2&&!hits.some(h=>h.attacker==="p2")){await hold("KeyD");await update(16);continue;}
    if(sj3SameFacing&&ours.length>=2&&!hits.some(h=>h.attacker==="p2")){await hold("KeyD");await update(16);continue;}
    if(zhao3LeftWalkTrial&&skill&&g.p2.active==="sasuke-zhao3"&&!hits.some(h=>h.sourceAction==="sasuke-zhao3")&&neutral(g.p1)){
      await hold("KeyA");await update(16);continue;
    }
    if(!neutral(g.p1)||skill){await hold(null);await update(16);continue;}
    const dx=g.p2.x-g.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA";
    if(ours.length<2){
      if(!jWait&&gap<=49&&g.p1.facing===Math.sign(dx)&&!g.p2.inAir&&["walk","idle"].includes(g.p2.pose)){await pulseJ();jWait=3;continue;}
      if(gap>43||g.p1.facing!==Math.sign(dx)){await hold(toward);await update(gap>85?65:25);}else{await hold(null);await update(33);}
    }else if(j3){
      await hold("KeyA");await update(16);
    }else if(sasukeBishaTrial){
      // Real player J after two full enemy W+J casts: P2 earns the
      // remaining Qi from actual damage in the same round, P1 remains
      // alive but below the signed 300 special damage.
      if(sasukeBishaFatal&&g.p1.hp>0&&g.p1.hp<=300&&g.p2.qi<100){
        if(!jWait&&gap<=49&&g.p1.facing===Math.sign(dx)&&g.p2.hittable&&["walk","idle"].includes(g.p2.pose)){await pulseJ();jWait=3;continue;}
        if(gap>43||g.p1.facing!==Math.sign(dx))await hold(toward);else await hold(null);
        await update(16);continue;
      }
      // The exact same legal left-edge idle from startup RED/GREEN lasts
      // until the original time-over; do not sample thousands of identical
      // idle snapshots in the heavy check. The real clock still runs every
      // callback, and resumes fine-grained observation before the round ends.
      if(sasukeBishaHeavy&&g.round===1&&g.time>2&&g.p1.x<100&&gap<=25&&g.p2.qi<100&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.facing===Math.sign(dx)){await hold(null);await update(960);continue;}
      if(g.p2.qi>100){await hold(null);await update(16);continue;}
      if(gap>25||g.p1.facing!==Math.sign(dx))await hold(toward);else await hold(null);await update(16);
    }else if(zhao3LeftWalkTrial){await hold("KeyA");await update(16);}
    else if(zhao3WalkTrial){await hold("KeyD");await update(16);}
    else if(zhao3Trial){
      if(hits.some(h=>h.attacker==="p2"))await hold(null);else if(g.p1.x>105)await hold("KeyA");else if(g.p1.facing!==Math.sign(dx)||gap>45)await hold(toward);else await hold(null);await update(16);
    }else if(upperJSameFacing){await hold("KeyD");await update(16);}
    else if(upperJ){
      if(g.p1.x>(upperJOpen?106:54))await hold("KeyA");else await hold(null);await update(16);
    }else if(sj3Wall){
      if(g.p1.x>(sj3LateWall?116:98))await hold("KeyA");else await hold(null);await update(16);
    }else if(j2){
      if(gap>40)await hold(toward);else await hold(null);await update(16);
    }else{if(g.p1.x>=240&&gap<150)await hold("KeyA");else await hold(null);await update(16);}
   }
  }finally{await hold(null);}
  await update(0);assert.deepEqual(await prefs(),applied);assert.deepEqual(external,[]);check();
  const evidence=await p.evaluate(()=>window.__firstNaturalMedia),control=await p.evaluate(()=>window.__sasukeUControl);
  assert.deepEqual(evidence.p2Inputs,[]);assert(evidence.keys.every(k=>["KeyA","KeyD","KeyJ"].includes(k.code)));
  const heldForHeavy=upperJ&&!upperJHeavy&&(sourceStop==="sasuke-up-j-heavy-boundary"||latest?.reason==="sasuke-up-j-heavy-boundary")&&[...contacts.values()].some(h=>h.sourceAction==="sasuke-up-j"&&h.hitType===1);
  const bishaStartPassed=sasukeBishaTrial&&!sasukeBishaHeavy&&!sasukeBishaFatal&&["sasuke-bisha-contact-boundary","sasuke-bisha-fatal-boundary"].includes(sourceStop??latest?.reason)&&rows.some(r=>r.p2.active==="sasuke-bisha"&&r.p2.frame===577);
  const status=sasukeBishaFatal&&done&&!sourceStop&&!latest?.reason?"PASS_BISHA_FATAL_ROUND2":sasukeBishaHeavy&&done&&!sourceStop&&!latest?.reason?"PASS_BISHA_LIVING_HEAVY":bishaStartPassed?"PASS_BISHA_STARTUP_WITH_BOUNDARY":heldForHeavy?"PASS_WITH_HEAVY_BOUNDARY":boundary(current)||latest?.reason||sourceStop?"BOUNDARY":done?"PASS":"INCONCLUSIVE";
  const report={status,scope:sj3LateWall?"controlled real ordinary Sasuke J1→J2 two nonwall hits then J3 true left wall, actual A/D/J; no state injection, not natural RNG":zhao3LeftWalkTrial?"controlled original Sasuke W+U chasing left target still physically walking on F460; no state injection, not natural RNG":zhao3WalkTrial?"controlled real ordinary Sasuke W+U same-direction forward chase, physical A/D/J; no state injection, not natural RNG":upperJSameFacing?"controlled real ordinary Sasuke W+J same-direction forward chase, physical A/D/J; no state injection, not natural RNG":zhao3Trial?"controlled genuine Sasuke zhao3 F454 original source lottery, physical A/D/J; no state injection, not natural RNG":sasukeBishaFatal?"controlled legal two Sasuke W+J and physical J charge with matched native option 50%/30s COM1; no actor, HP/Qi/clock injection":sasukeBishaTrial?"controlled original Sasuke I startup after real W+J charge, native 100% life/60s COM1; no actor or HP/Qi/clock injection":sj3SameFacing?"controlled original Sasuke J1→J2→J3 source lotteries, real right-wall same-facing; no combat state injection":upperJOpen?"controlled original Sasuke W+J source lottery, ordinary open ground input; no combat state injection":upperJ?"controlled original Sasuke W+J source lottery, near-wall normal ground input; no combat state injection":sj3Wall?"controlled original Sasuke J1→J2→J3 source lotteries, real left wall; no combat state injection":sj3?"controlled native Sasuke J1→J2→J3 source lotteries, no combat state injection":j3?"controlled native Sakura J1→J2→J3 left-wall source follow, no combat state injection":j2?"controlled native ordinary Sasuke J1→J2 source follow; not natural RNG, no combat state injection":"controlled legal same-facing ordinary Sasuke zhao1; not natural RNG, no combat state injection",settings,mission,control,done:done?{tick:done.tick,p1:done.p1,p2:done.p2,score:done.score}:null,phase:current.a?.phase,sourceStop,reason:latest?.reason,notice:current.notice,contacts:[...contacts.values()],rows,inputs,media:evidence,errors,external};await save(report);
  if(!["PASS","PASS_WITH_HEAVY_BOUNDARY","PASS_BISHA_STARTUP_WITH_BOUNDARY","PASS_BISHA_LIVING_HEAVY","PASS_BISHA_FATAL_ROUND2"].includes(status)){process.exitCode=2;}
  else if(zhao3LeftWalkTrial){
   assert(control.skill&&control.first&&control.mission===1&&done);
   assert(control.skill.p1.pose==="walk"&&control.skill.p2.pose==="walk"&&control.skill.p1.facing===-1&&control.skill.p2.facing===-1&&control.skill.p1.x<control.skill.p2.x);
   const cast=rows.filter(r=>r.p2.active==="sasuke-zhao3"),entry=cast[0],pre=rows.findLast(r=>r.tick<entry.tick);
   assert.equal(entry.p2.frame,454);assert.equal(entry.p2.vecX,0);assert(Math.abs(entry.p2.x-pre.p2.x+4)<1e-8);
   assert(cast.some(r=>r.p2.frame===455&&Math.abs(r.p2.qi-entry.p2.qi-5)<1e-8));
   assert(cast.some(r=>r.p2.frame===456&&r.p2.vecX===-13.6&&r.p2.vecY===-8&&r.p2.shadow));
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-zhao3");
   const h=hits[0],at=rows.find(r=>r.tick===h.tick),hpre=rows.findLast(r=>r.tick<h.tick);
   assert(hpre.p1.pose==="walk"&&hpre.p1.facing===-1&&hpre.p2.facing===-1);
   assert.deepEqual([h.frame,h.hpBefore,h.hpAfter,h.hitType,h.wall,h.recoil],[460,480,430,3,false,null]);
   assert.deepEqual(h.hitVO,{id:"zh3",power:50,hitType:3,hitx:7,hity:-7,hurtTime:700,hurtType:0,isBreakDef:false});
   assert.deepEqual(h.hurtVelocity,{x:-7,y:-13});assert.equal(at.freeze,24);assert.equal(at.p1.facing,-1);
   assert(Math.abs(at.p1.qi-control.skill.p1.qi-4)<1e-8&&Math.abs(at.p2.qi-control.skill.p2.qi-13.5)<1e-8);
   assert(evidence.sasukeZhao3Paint.some(r=>r.tick===entry.tick)&&evidence.fx.some(r=>r.symbol===651&&r.tick===h.tick));
   assert(evidence.audio.some(r=>r.tick===h.tick-1&&r.samples===19584&&r.rate===44100&&r.event==="start"));
   assert(evidence.audio.some(r=>Math.abs(r.tick-h.tick)<=1&&r.samples===8064&&r.rate===11025&&r.event==="start"));
   assert.equal(hits.length,2);
   const second=hits[1],secondAt=rows.find(r=>r.tick===second.tick);
   assert.deepEqual([second.frame,second.hpBefore,second.hpAfter,second.hitType,second.wall,second.recoil],[468,430,370,3,false,null]);
   assert.deepEqual(second.hitVO,{id:"zh31",power:60,hitType:3,hitx:10,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false});
   assert.deepEqual(second.hurtVelocity,{x:-10,y:-8});assert.equal(secondAt.freeze,24);assert.equal(secondAt.p1.facing,1);
   assert(Math.abs(secondAt.p1.qi-at.p1.qi-4.8)<1e-8&&Math.abs(secondAt.p2.qi-at.p2.qi-10.2)<1e-8);
   assert(evidence.fx.some(r=>r.symbol===651&&r.tick===second.tick));
   assert(evidence.audio.some(r=>r.tick===second.tick-1&&r.samples===31104&&r.rate===44100&&r.event==="start"));
   assert(evidence.audio.some(r=>Math.abs(r.tick-second.tick)<=1&&r.samples===8064&&r.rate===11025&&r.event==="start"));
   assert(done.p1.hp===370&&done.p2.hp===420&&done.p1.frame===1&&done.p2.frame===1&&done.p1.hittable&&done.p2.hittable);
  }
  else if(zhao3WalkTrial){
   assert(control.skill&&control.dash&&control.mission===1&&done);
   assert(control.skill.p1.pose==="walk"&&control.skill.p2.pose==="walk"&&control.skill.p1.facing===1&&control.skill.p2.facing===1&&control.skill.p1.x>control.skill.p2.x);
   const cast=rows.filter(r=>r.p2.active==="sasuke-zhao3"),entry=cast[0],pre=rows.findLast(r=>r.tick<entry.tick);
   assert.equal(entry.p2.frame,454);assert.equal(entry.p2.vecX,0);assert(Math.abs(entry.p2.x-pre.p2.x-4)<1e-8);
   assert(cast.some(r=>r.p2.frame===455&&Math.abs(r.p2.qi-entry.p2.qi-5)<1e-8));
   assert(cast.some(r=>r.p2.frame===456&&r.p2.vecX===13.6&&r.p2.vecY===-8&&r.p2.shadow));
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-zhao3");
   const h=hits[0],at=rows.find(r=>r.tick===h.tick);
   assert.deepEqual([h.frame,h.hpBefore,h.hpAfter,h.hitType,h.wall,h.recoil],[460,500,450,3,false,null]);
   assert.deepEqual(h.hitVO,{id:"zh3",power:50,hitType:3,hitx:7,hity:-7,hurtTime:700,hurtType:0,isBreakDef:false});
   assert.deepEqual(h.hurtVelocity,{x:7,y:-13});assert.equal(at.freeze,24);
   assert(Math.abs(at.p1.qi-control.skill.p1.qi-4)<1e-8&&Math.abs(at.p2.qi-control.skill.p2.qi-13.5)<1e-8);
   assert(evidence.sasukeZhao3Paint.some(r=>r.tick===entry.tick)&&evidence.fx.some(r=>r.symbol===651&&r.tick===h.tick));
   assert(evidence.audio.some(r=>r.tick===h.tick-1&&r.samples===19584&&r.rate===44100&&r.event==="start"));
   assert(evidence.audio.some(r=>Math.abs(r.tick-h.tick)<=1&&r.samples===8064&&r.rate===11025&&r.event==="start"));
   assert.equal(hits.length,2);
   const second=hits[1],secondAt=rows.find(r=>r.tick===second.tick);
   assert.deepEqual([second.frame,second.hpBefore,second.hpAfter,second.hitType,second.wall,second.recoil],[468,450,390,3,false,null]);
   assert.deepEqual(second.hitVO,{id:"zh31",power:60,hitType:3,hitx:10,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false});
   assert.deepEqual(second.hurtVelocity,{x:10,y:-8});assert.equal(secondAt.freeze,24);
   assert(Math.abs(secondAt.p1.qi-at.p1.qi-4.8)<1e-8&&Math.abs(secondAt.p2.qi-at.p2.qi-10.2)<1e-8);
   assert(evidence.fx.some(r=>r.symbol===651&&r.tick===second.tick));
   assert(evidence.audio.some(r=>r.tick===second.tick-1&&r.samples===31104&&r.rate===44100&&r.event==="start"));
   assert(evidence.audio.some(r=>Math.abs(r.tick-second.tick)<=1&&r.samples===8064&&r.rate===11025&&r.event==="start"));
   assert(done.p1.hp===390&&done.p2.hp===420&&done.p1.frame===1&&done.p2.frame===1&&done.p1.hittable&&done.p2.hittable);
  }
  else if(zhao3Trial){
   assert(control.skill&&control.first&&control.mission===1);
   const cast=rows.filter(r=>r.p2.active==="sasuke-zhao3");
   assert(cast.length&&cast[0].p2.frame===454);
   assert(cast.some(r=>r.p2.frame===455&&Math.abs(r.p2.qi-control.skill.p2.qi-5)<1e-8));
   assert(cast.some(r=>r.p2.frame===456&&r.p2.vecX===-13.6&&r.p2.vecY===-8&&r.p2.shadow));
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-zhao3");
   const h=hits[0],at=rows.find(r=>r.tick===h.tick);
   assert.deepEqual([h.frame,h.hpBefore,h.hpAfter,h.hitType,h.wall,h.recoil],[460,480,430,3,false,null]);
   assert.deepEqual(h.hitVO,{id:"zh3",power:50,hitType:3,hitx:7,hity:-7,hurtTime:700,hurtType:0,isBreakDef:false});
   assert.deepEqual(h.hurtVelocity,{x:-7,y:-13});assert.equal(at.freeze,24);
   assert(Math.abs(at.p1.qi-control.skill.p1.qi-4)<1e-8&&Math.abs(at.p2.qi-control.skill.p2.qi-13.5)<1e-8);
   assert(evidence.sasukeZhao3Paint.some(r=>r.tick===cast[0].tick)&&evidence.fx.some(r=>r.symbol===651&&r.tick===h.tick));
   assert.deepEqual(evidence.audio.filter(r=>r.tick===h.tick-1&&r.event==="start").map(r=>[r.samples,r.rate]),[[19584,44100],[8064,44100],[8064,11025]]);
   assert.equal(hits.length,2);
   const second=hits[1],secondAt=rows.find(r=>r.tick===second.tick);
   assert.deepEqual([second.frame,second.hpBefore,second.hpAfter,second.hitType,second.wall,second.recoil],[468,430,370,3,true,14]);
   assert.deepEqual(second.hitVO,{id:"zh31",power:60,hitType:3,hitx:10,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false});
   assert.deepEqual(second.hurtVelocity,{x:-10,y:-8});assert.equal(secondAt.freeze,24);
   assert(Math.abs(secondAt.p1.qi-at.p1.qi-4.8)<1e-8&&Math.abs(secondAt.p2.qi-at.p2.qi-10.2)<1e-8);
   assert(evidence.fx.some(r=>r.symbol===651&&r.tick===second.tick));
   assert(evidence.audio.some(r=>r.tick===second.tick-1&&r.samples===31104&&r.rate===44100&&r.event==="start"));
   assert(evidence.audio.some(r=>Math.abs(r.tick-second.tick)<=1&&r.samples===8064&&r.rate===11025&&r.event==="start"));
   assert(done&&done.p1.hp===370&&done.p2.hp===420);
  }
  else if(sasukeBishaTrial){
   assert(control.bisha&&control.bisha.p2.qi>=100&&control.casts.length>0&&control.mission===1);
   const cast=rows.filter(r=>r.p2.active==="sasuke-bisha");assert(cast.length&&cast[0].p2.frame===538);
   assert(Math.abs(cast[0].p2.qi-(control.bisha.p2.qi-100))<1e-8);
   const cinema=cast.filter(r=>r.p2.sasukeBishaState?.casterOnly);assert(cinema.length>20&&cinema[0].p2.frame===541&&cinema.at(-1).p2.frame===557);
   assert(cinema.every(r=>r.time===cinema[0].time&&r.p1.hp===cinema[0].p1.hp&&r.p1.x===cinema[0].p1.x&&r.p1.frame===cinema[0].p1.frame&&r.p2.x===cinema[0].p2.x));
   assert(cast.some(r=>r.p2.frame===558&&!r.p2.sasukeBishaState?.casterOnly&&r.p2.sasukeBishaState?.checker)&&cast.some(r=>r.p2.frame===577));
   assert(evidence.sasukeFacePaint.length>0&&evidence.sasukeBishaPaint.length>0&&evidence.sasukeBishaFlashPaint.length>0);
   assert.equal(evidence.audio.filter(x=>x.event==="start"&&x.samples===13248&&x.rate===11025&&x.channels===1&&x.tick>=cast[0].tick).length,1);
   assert.equal(evidence.audio.filter(x=>x.event==="start"&&x.samples===6696&&x.rate===11025&&x.channels===1&&x.tick>=cast[0].tick).length,1);
   if(sasukeBishaFatal){
    const hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-bisha"&&h.attacker==="p2"&&h.target==="p1");
    assert.equal(hits.length,1);const h=hits[0],at=rows.find(r=>r.tick===h.tick);
    assert.deepEqual([h.frame,h.hpAfter,h.hitType,h.wall,h.recoil],[577,0,9,false,null]);
    assert(h.hpBefore>0&&h.hpBefore<=300&&at.p1.hp===0);
    const ko=rows.filter(r=>r.phase==="ko-result");assert(ko.length>0&&ko.every(r=>r.p1.hp===0));
    assert(ko.some(r=>r.settle?.ko?.locked&&r.settle?.ko?.source==="sasuke-bisha-fatal"));
    assert(ko.some(r=>r.settle?.ko?.slowMotion));assert(ko.some(r=>r.settle?.p2Wins===1));
    assert(ko.some(r=>r.p1.frame===777)&&ko.some(r=>r.p1.frame===790)&&ko.some(r=>r.p1.frame===814&&r.settle?.ko?.phase==="down"));
    assert(!ko.some(r=>r.p1.frame>=823&&r.p1.frame<=831));
    const voice=evidence.audio.filter(x=>x.event==="start"&&x.samples===70905&&x.rate===22050&&x.channels===1&&x.tick>=h.tick-1);
    assert.equal(voice.length,1);assert(done&&done.round===2&&done.p1.hp===500&&done.p2.hp===500);
    assert(ko.some(r=>r.settle?.ko?.announcer?.soundId===2217&&r.settle.ko.announcer.status==="unavailable"&&r.settle.ko.announcer.scheduled));
    assert.deepEqual(new Set(evidence.enhancedKoBgPaint.map(x=>x.source.slice(0,2).join(","))),new Set(["0,0","800,0","0,600","800,600"]));
    const bg=ko.filter(r=>r.settle?.ko?.enhancedBackground);
    assert.deepEqual([bg[0].settle.ko.enhancedBackground.age,bg.at(-1).settle.ko.enhancedBackground.age],[0,60]);
    assert.deepEqual(new Set(bg.map(r=>r.settle.ko.enhancedBackground.age)),new Set(Array.from({length:61},(_,i)=>i)));
    assert(ko.some(r=>r.tick>bg.at(-1).tick&&r.settle?.ko?.enhancedBackground===null));
    const castVoice=evidence.audio.filter(x=>x.event==="start"&&x.samples===11291&&x.rate===22050&&x.channels===1&&x.tick>=h.tick-1);
    assert.equal(castVoice.length,1);assert(castVoice[0].tick>bg.at(-1).tick);
    assert.equal(evidence.audio.filter(x=>x.event==="start"&&x.samples===17792&&x.rate===22050&&x.channels===1&&x.tick>=h.tick-1).length,1);
    assert.equal(evidence.audio.filter(x=>x.event==="start"&&x.samples===57152&&x.rate===22050&&x.channels===1&&x.tick>=h.tick-1).length,1);
    assert.equal(evidence.audio.filter(x=>x.event==="start"&&x.samples===19264&&x.tick>=h.tick-1).length,0,"normal KO announcer must not substitute for missing special one");
   }else if(!sasukeBishaHeavy){assert(![...contacts.values()].some(h=>h.sourceAction==="sasuke-bisha"));}
   else{
    const received=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-bisha"&&h.attacker==="p2"&&h.target==="p1");
    assert.equal(received.length,1);const h=received[0],at=rows.find(r=>r.tick===h.tick);
    assert.deepEqual([h.frame,h.hpBefore,h.hpAfter,h.hitType,h.wall,h.recoil],[577,830,530,9,false,null]);
    assert.deepEqual(h.hurtVelocity,{x:-15,y:0});assert(at&&at.freeze===24&&at.p1.hp===530);
    const prior=rows.filter(r=>r.tick<h.tick).at(-1);assert(prior&&Math.abs(at.p1.qi-prior.p1.qi-20)<1e-8);
    assert(Math.abs(at.p2.qi-cast[0].p2.qi)<1e-8);
    const voice=evidence.audio.filter(x=>x.event==="start"&&x.samples===11291&&x.rate===22050&&x.channels===1&&x.tick>=h.tick);
    assert.equal(voice.length,1);assert(voice[0].tick>=h.tick+24);
    assert(evidence.sasukeShockPaint.some(x=>x.symbol===701&&x.tick>=h.tick)&&evidence.sasukeShockPaint.some(x=>x.symbol===131&&x.tick>=h.tick));
    assert(evidence.sasukeShockTintPaint.some(x=>x.tick>=h.tick));
    const frozen=rows.filter(r=>r.tick>=h.tick&&r.tick<h.tick+24);
    assert(frozen.length>=20&&frozen.every(r=>r.p1.hp===530&&r.p1.frame===777&&r.p1.hitGap===4&&r.p2.frame===577&&r.p2.x===at.p2.x));
    assert(rows.some(r=>r.tick===h.tick+24&&r.freeze===0));
    for(const frame of [790,795,805,814,823])assert(rows.some(r=>r.tick>=h.tick&&r.p1.frame===frame),"missing original living fly recovery frame "+frame);
    assert(rows.some(r=>r.p1.currentHurtDamage===300&&r.p1.actionState===22));
    assert(rows.some(r=>r.tick>=h.tick&&r.shock?.attached?.tinted===true)&&!rows.at(-1).shock?.attached?.tinted);
    assert(evidence.audio.some(x=>x.event==="start"&&x.samples===17792&&x.rate===22050&&x.channels===1&&x.tick>=h.tick-1));
    assert(done&&done.p1.hp===530&&done.p2.hp===1000&&done.p1.frame===1&&done.p2.frame===1&&done.p1.hittable&&done.p2.hittable);
   }
  }else if(upperJSameFacing){
   assert(control.skill&&control.dash&&control.mission===1&&done);
   assert(control.skill.p1.pose==="walk"&&control.skill.p2.pose==="walk"&&control.skill.p1.facing===1&&control.skill.p2.facing===1&&control.skill.p1.x>control.skill.p2.x);
   const cast=rows.filter(r=>r.p2.active==="sasuke-up-j"),entry=cast[0],pre=rows.findLast(r=>r.tick<entry.tick);
   assert.equal(entry.p2.frame,306);assert.equal(entry.p2.vecX,0);assert(Math.abs(entry.p2.x-pre.p2.x-4)<1e-8);
   assert(cast.some(r=>r.p2.frame===307&&Math.abs(r.p2.qi-entry.p2.qi-10)<1e-8));
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-up-j");
   assert.deepEqual(hits.map(h=>[h.frame,h.hpBefore,h.hpAfter,h.hitType,h.wall,h.recoil]),[[312,500,470,1,false,null],[320,470,440,1,false,null],[329,440,410,1,false,null],[341,410,330,9,false,null]]);
   assert(hits.slice(0,3).every(h=>h.hurtVelocity.x===1&&h.hurtVelocity.y===0&&rows.find(r=>r.tick===h.tick).freeze===3));
   assert.deepEqual(hits[3].hurtVelocity,{x:10,y:0});assert.equal(rows.find(r=>r.tick===hits[3].tick).freeze,24);
   assert(evidence.sasukeUpperJPaint.length>100&&evidence.audio.some(a=>a.samples===17792&&a.rate===22050&&a.tick===hits[3].tick));
   assert(done.p1.hp===330&&done.p2.hp===420&&done.p1.frame===1&&done.p2.frame===1&&done.p1.hittable&&done.p2.hittable);
  }else if(upperJ){
   assert(control.skill&&control.mission===1);const cast=rows.filter(r=>r.p2.active==="sasuke-up-j"),first=[...contacts.values()].find(h=>h.sourceAction==="sasuke-up-j");
   assert(cast.length&&cast[0].p2.frame===306);
   assert(Math.abs(cast.find(r=>r.p2.frame===307).p2.qi-control.skill.p2.qi-10)<1e-8);
   assert(first&&first.hitType===1&&[312,313].includes(first.frame)&&first.hpAfter===470);
   const at=rows.find(r=>r.tick===first.tick);assert(at&&at.freeze===3&&at.p1.hitGap===4);
   assert(rows.some(r=>r.tick===first.tick+3&&r.freeze===0));
   assert(evidence.sasukeUpperJPaint.length>0);assert(evidence.fx.some(x=>x.symbol===519&&x.tick===first.tick));
   assert(evidence.audio.some(x=>x.event==="start"&&x.samples===19584&&x.rate===44100&&x.channels===2));
   assert(evidence.audio.some(x=>x.event==="start"&&x.samples===8064&&x.rate===44100&&x.channels===1));
   if(heldForHeavy)assert([341,342,343].includes(latest.p2.frame));else assert(done.p1.frame===1&&done.p2.frame===1);
   if(upperJHeavy){
    const hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-up-j");
    assert.deepEqual(hits.map(h=>[h.frame,h.hpAfter,h.hitType]),[[312,470,1],[320,440,1],[329,410,1],[341,330,9]]);
    const last=hits.at(-1),strike=rows.find(r=>r.tick===last.tick),frozen=rows.filter(r=>r.tick>=last.tick&&r.tick<last.tick+24);
    assert.equal(last.wall,!upperJOpen);if(upperJOpen){assert(hits.every(h=>h.wall===false&&h.recoil==null));}else assert(Math.abs(last.recoil-14)<1e-8);assert.deepEqual(last.hurtVelocity,{x:-10,y:0});
    assert(strike&&strike.freeze===24&&strike.p1.hp===330&&strike.p1.hitGap===4&&strike.p1.frame===777);
    assert(frozen.length>=20&&frozen.every(r=>r.p1.hp===330&&r.p1.frame===777&&r.p1.hitGap===4&&r.p2.frame===341&&r.p2.x===strike.p2.x));
    assert(rows.some(r=>r.tick===last.tick+24&&r.freeze===0));
    for(const frame of [795,805,814,823])assert(rows.some(r=>r.tick>=last.tick&&r.p1.frame===frame),"missing original living fly recovery frame "+frame);
    assert(evidence.sasukeShockPaint.some(p=>p.symbol===701));assert(evidence.sasukeShockPaint.some(p=>p.symbol===131));assert(evidence.sasukeShockTintPaint.length>0&&rows.some(r=>r.shock?.attached?.tinted===true)&&!rows.at(-1).shock?.attached?.tinted);
    assert.equal(evidence.audio.filter(x=>x.event==="start"&&x.samples===17792&&x.rate===22050&&x.channels===1&&x.tick>=last.tick-1).length,1);
    assert.deepEqual([done.p1.hp,done.p2.hp,done.p1.y,done.p2.y,done.score],[330,420,570,570,64]);
    assert(Math.abs(done.p1.qi-27.2)<1e-8&&Math.abs(done.p2.qi-45.3)<1e-8);
   }
  }else if(j3){
   assert(control.first&&control.follow&&control.third&&control.mission===1);
   assert(control.third.p1.isTouchSide&&control.third.p1.pose==="hurt"&&control.third.p2.pose==="j2");
   const all=[...contacts.values()],hits=all.filter(h=>h.attacker==="p2"),heavy=hits.find(h=>h.sourceAction==="sakura-j3"),cast=rows.filter(r=>r.p2.pose==="j3");
   assert.deepEqual(hits.map(h=>h.frame),[162,186,220]);assert.deepEqual(hits.map(h=>h.hpAfter),[470,430,370]);
   assert(heavy.wall&&heavy.recoil===7);assert.deepEqual(heavy.hurtVelocity,{x:-5,y:0});assert.deepEqual(heavy.hitVO,{id:"k3",power:60,hitType:3,hitx:5,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
   assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:33},(_,i)=>210+i));
   const launched=cast.find(r=>r.p2.frame===216);assert.equal(launched.p2.vecX,-12);
   const contact=rows.find(r=>r.tick===heavy.tick),frozen=rows.filter(r=>r.tick>=heavy.tick&&r.tick<heavy.tick+24);
   assert.equal(contact.freeze,24);assert.equal(contact.p2.vec2X,7);assert.equal(contact.p1.actionState,21);assert.equal(contact.p1.vecY,0);assert.equal(contact.p1.hitGap,4);
   assert(frozen.length>=20&&frozen.every(r=>r.p1.frame===contact.p1.frame&&r.p2.frame===contact.p2.frame&&r.p1.hp===370&&r.p1.hitGap===4&&r.p2.vec2X===7));
   assert(rows.some(r=>r.tick>heavy.tick&&r.freeze===0&&r.p2.vec2X<7));assert(rows.some(r=>r.p1.frame===784&&r.p1.actionState===21));
   assert.equal(done.p1.hp,370);assert.equal(done.p2.hp,420);assert.equal(done.score,64);
   assert(Math.abs(done.p1.qi-(13.6+130*.08))<1e-8&&Math.abs(done.p2.qi-(6.4+130*.17))<1e-8);
   assert(evidence.sakuraJ3Paint.length>=33&&cast.every(v=>evidence.sakuraJ3Paint.some(p=>p.tick===v.tick)));
   const sounds=evidence.audio.filter(a=>a.running&&!a.loop&&a.event==="start"&&a.tick>=cast[0].tick-1);
   for(const [samples,rate,channels] of [[18432,44100,2],[8261,22050,1],[8064,11025,1]])assert.equal(sounds.filter(a=>a.samples===samples&&a.rate===rate&&a.channels===channels).length,1);
   assert(evidence.fx.some(v=>v.symbol===651));
  }else if(sj3){
   assert(control.first&&control.follow&&control.third&&control.mission===1);
   if(sj3LateWall)assert.deepEqual([...contacts.values()].filter(h=>h.sourceAction==="sasuke-j2").map(h=>[h.window,h.wall]),[[192,false],[198,false]]);
   const all=[...contacts.values()],hits=all.filter(h=>h.attacker==="p2"),heavy=hits.filter(h=>h.sourceAction==="sasuke-j3"),cast=rows.filter(r=>r.p2.pose==="j3");
   assert.equal(heavy.length,1);const h=heavy[0];assert([230,231,232].includes(h.frame));assert.equal(h.hitType,6);assert.equal(h.hpBefore-h.hpAfter,80);assert.equal(h.wall,sj3Wall||sj3SameFacing);if(sj3Wall||sj3SameFacing){assert(Math.abs(h.recoil-(sj3SameFacing?-11.2:11.2))<1e-8);assert.deepEqual(h.hurtVelocity,{x:sj3SameFacing?8:-8,y:0});}
   assert.deepEqual(h.hitVO,{id:"k3",power:80,hitType:6,hitx:8,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
   assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:23},(_,i)=>224+i));assert.equal(cast.find(r=>r.p2.frame===227).p2.vecX,16*cast[0].p2.facing);if(sj3SameFacing)assert(control.dash&&control.first.p1.facing===1&&control.first.p2.facing===1&&control.third.p1.facing===1&&control.third.p2.facing===1);
   const contact=rows.find(r=>r.tick===h.tick),frozen=rows.filter(r=>r.tick>=h.tick&&r.tick<h.tick+24);assert.equal(contact.freeze,24);
   assert.equal(contact.p1.hitGap,4);if(sj3Wall||sj3SameFacing){assert((sj3SameFacing?contact.p1.x>=986:contact.p1.x<=14)&&control.third.p1.pose==="hurt");const release=rows.find(r=>r.tick===h.tick+24),next=rows.find(r=>r.tick===h.tick+25);assert(release&&next);assert(Math.abs(release.p2.x-contact.p2.x-(contact.p2.vecX+h.recoil)*.5)<1e-8);assert(Math.abs(next.p2.x-release.p2.x-(release.p2.vecX+h.recoil-Math.sign(h.recoil)*.9)*.5)<1e-8);}assert(frozen.length>=20&&frozen.every(r=>r.p1.frame===contact.p1.frame&&r.p2.frame===contact.p2.frame&&r.p1.hp===h.hpAfter&&r.p1.hitGap===4&&(!(sj3Wall||sj3SameFacing)||r.p2.x===contact.p2.x)));
   assert.equal(done.p1.hp,h.hpAfter);assert.equal(done.p2.hp,420);assert.equal(done.score,64);assert.equal(done.p1.frame,1);assert.equal(done.p2.frame,1);
   assert(evidence.sasukeJ3Paint.length>=23&&cast.every(v=>evidence.sasukeJ3Paint.some(p=>p.tick===v.tick)));
   const sounds=evidence.audio.filter(x=>x.running&&!x.loop&&x.event==="start"&&x.tick>=cast[0].tick-1);
   for(const [samples,rate,channels] of [[17280,44100,2],[8261,22050,2],[9024,22050,1]])assert.equal(sounds.filter(v=>v.samples===samples&&v.rate===rate&&v.channels===channels).length,1);
   assert(evidence.fx.some(x=>x.symbol===507));assert(!evidence.fx.some(x=>x.tick===h.tick&&x.symbol===662));
  }else if(j2){
   assert(control.first&&control.follow&&control.mission===1);assert.equal(control.follow.p2.frame,171);
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-j2"),cast=rows.filter(r=>r.p2.pose==="j2");
   assert.deepEqual(hits.map(h=>[h.window,h.hitType]),[[192,2],[198,2]]);
   assert(hits.every(h=>h.frame===h.window||h.frame===h.window+1));
   assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:26},(_,i)=>187+i));
   assert.equal(cast.find(r=>r.p2.frame===190).p2.vecX,8*cast[0].p2.facing);
   const first=hits[0],r=rows.find(v=>v.tick===first.tick);assert.equal(r.freeze,3);
   assert.equal(done.p2.hp,420);assert.equal(done.score,64);
   const j1=[...contacts.values()].filter(h=>h.attacker==="p2"&&!h.sourceAction);assert(j1.length<=1);
   assert.equal(done.p1.hp,500-20*j1.length-60);
   assert(evidence.sasukeJ2Paint.length>0&&cast.every(v=>evidence.sasukeJ2Paint.some(p=>p.tick===v.tick)));
   const sounds=evidence.audio.filter(a=>a.running&&a.event==="start"&&a.tick>=cast[0].tick-1&&a.tick<cast.at(-1).tick);
   assert.equal(sounds.filter(a=>a.samples===11520&&a.rate===44100&&a.channels===2).length,2);
   assert.equal(sounds.filter(a=>a.samples===8064&&a.rate===44100&&a.channels===1).length,2);
   assert(evidence.fx.some(v=>v.symbol===662));
  }else{
   assert(control.skill&&control.mission===1);const hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-zhao1"),cast=rows.filter(r=>r.p2.active==="sasuke-zhao1");
   assert.deepEqual(hits.map(h=>[h.id,h.hpBefore-h.hpAfter,h.hitType]),[["zh1",40,2],["zh12",70,3]]);
   assert.deepEqual(hits.map(h=>[h.hpBefore,h.hpAfter]),[[500,460],[460,390]]);
   assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:29},(_,i)=>360+i));
   assert(cast.some(r=>r.p2.frame===366&&r.p2.facing===-1));
   assert(rows.some(r=>r.p1.active==="zhao3-fly"&&r.p1.frame===790));assert(rows.some(r=>r.p1.active==="zhao3-fly"&&r.p1.frame===823));
   assert(done.p1.hp===390&&done.p2.hp===420&&done.score===64);
   assert(Math.abs(done.p1.qi-control.skill.p1.qi-8.8)<1e-8&&Math.abs(done.p2.qi-control.skill.p2.qi-23.7)<1e-8);
   assert(evidence.zhao1Paint.length>0&&evidence.guardPaint.length>0);
   const sounds=evidence.audio.filter(x=>x.event==="start"&&x.running&&x.tick>=cast[0].tick);
   for(const [samples,channels,count] of [[19584,2,1],[8064,1,2],[11520,2,1]])assert.equal(sounds.filter(x=>x.samples===samples&&x.channels===channels&&x.rate===44100).length,count);
   assert(evidence.fx.some(x=>x.symbol===662)&&evidence.fx.some(x=>x.symbol===651));
  }
 }
}finally{await browser.close();}
