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
const zhao3LeftWalkTrial=process.env.BVN_SASUKE_ZHAO3_LEFTWALK_REPLAY==="1",zhao3WalkTrial=process.env.BVN_SASUKE_ZHAO3_WALK_REPLAY==="1",upperJSameFacing=process.env.BVN_SASUKE_UPPER_J_SAMEFACE_REPLAY==="1",zhao3Trial=true,sasukeBishaFatal=process.env.BVN_SASUKE_GROUND_BISHA_FATAL_REPLAY==="1",sasukeBishaHeavy=process.env.BVN_SASUKE_GROUND_BISHA_HEAVY_REPLAY==="1",sasukeBishaTrial=sasukeBishaFatal||sasukeBishaHeavy||process.env.BVN_SASUKE_GROUND_BISHA_REPLAY==="1",upperJOpen=process.env.BVN_SASUKE_UPPER_J_OPEN_REPLAY==="1",upperJHeavy=upperJSameFacing||upperJOpen||process.env.BVN_SASUKE_UPPER_J_HEAVY_REPLAY==="1",upperJ=upperJHeavy||process.env.BVN_SASUKE_UPPER_J_REPLAY==="1",sj3SameFacing=process.env.BVN_SASUKE_J3_SAMEFACE_REPLAY==="1",sj3Wall=process.env.BVN_SASUKE_J3_WALL_REPLAY==="1",sj3=sj3SameFacing||sj3Wall||process.env.BVN_SASUKE_J3_REPLAY==="1",j3=process.env.BVN_SAKURA_J3_REPLAY==="1",j2=sj3||!j3&&process.env.BVN_SASUKE_J2_REPLAY==="1",opponent=j3?"sakura":"sasuke";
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
 await p.addInitScript(({skillLine,attackLine,superLine,dashLine,moveLine,range,body,bishaRange,j2,j3,sj3,sj3Wall,sj3SameFacing,upperJ,upperJOpen,upperJSameFacing,sasukeBishaTrial,sasukeBishaFatal,zhao3Trial,zhao3WalkTrial,zhao3LeftWalkTrial,opponent})=>{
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
    if(sj3Wall&&!c.first&&g?.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>100)return .95;
    return .04;}
   if(g&&tick!==g.tick){tick=g.tick;k=0;j=0;}
   if(sasukeBishaTrial&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+superLine+":")){j++;if(!c.bisha&&g.p2.qi>=100&&(sasukeBishaFatal?g.p1.hp>0&&g.p1.hp<=300:g.p1.hp>300)&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===-1&&g.p1.x>(sasukeBishaFatal?13:100)&&g.p2.x>g.p1.x&&j===1&&overlaps(rect(bishaRange,g.p2),rect(body,g.p1))){c.bisha={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}}
   if(stack.includes("stock-arcade-candidate-ai.mjs:"+skillLine+":")&&g&&!j2&&!j3){k++;
    const dx=g.p2.x-g.p1.x;
    if(zhao3LeftWalkTrial&&!c.skill&&c.first&&g.contacts.some(h=>h.attacker==="p2")&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=110&&g.p1.x<=230&&dx>=35&&dx<=70&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===-1&&g.p2.facing===-1&&k===3&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(zhao3WalkTrial&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=500&&g.p1.x<=900&&dx<=-30&&dx>=-85&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===1&&k===3&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(upperJSameFacing&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=500&&g.p1.x<=900&&dx<=-35&&dx>=-85&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===1&&k===1&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(zhao3Trial&&!zhao3LeftWalkTrial&&!zhao3WalkTrial&&!c.skill&&c.first&&g.contacts.some(h=>h.attacker==="p2")&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=43&&g.p1.x<=100&&dx>=24&&dx<=60&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===-1&&k===1&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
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
    if(!c.first&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&(sj3SameFacing?g.p1.x>=988&&g.p1.pose==="walk"&&g.p1.facing===1&&g.p2.facing===1&&g.p2.x<g.p1.x&&g.p1.x-g.p2.x>=12&&g.p1.x-g.p2.x<=45:!sj3Wall||g.p1.x>=65&&g.p1.x<=85&&g.p1.pose==="idle"&&g.p1.facing===1&&g.p2.facing===-1&&g.p2.x>g.p1.x&&g.p2.pose==="idle")&&["idle","walk"].includes(g.p2.pose)&&g.p2.hittable&&["idle","walk"].includes(g.p1.pose)&&g.p1.hittable&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.first={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(c.first&&!c.follow&&g.p2.pose==="j1"&&g.p2.frame===(sj3SameFacing?171:sj3Wall?172:171)&&g.p1.hittable){c.follow={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(sj3&&c.follow&&!c.third&&g.p2.pose==="j2"&&g.p2.frame>=202&&g.p2.frame<=(sj3SameFacing?209:208)&&g.p1.hittable&&(sj3SameFacing?g.p2.frame===208&&g.p1.x>=986&&g.p1.pose==="hurt"&&g.p1.facing===1&&g.p2.facing===1:sj3Wall?g.p2.frame===205&&g.p1.x<=14&&g.p1.pose==="hurt":g.p1.x>40&&g.p1.x<960)){c.third={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
   }
   c.blocked++;return .95;
  };Object.defineProperty(window,"__sasukeUControl",{get:()=>c});
 },{skillLine,attackLine,superLine,dashLine,moveLine,j2,j3,sj3,sj3Wall,sj3SameFacing,upperJ,upperJOpen,upperJSameFacing,sasukeBishaTrial,sasukeBishaFatal,zhao3Trial,zhao3WalkTrial,zhao3LeftWalkTrial,opponent,range:readArcadeCandidateNeutralGrant(opponent,zhao3Trial?"skill1":upperJ||sasukeBishaTrial?"skill2":j2||j3?"attack":"zhao1").body,bishaRange:readArcadeCandidateNeutralGrant(opponent,"bisha").body,body:readStockFirstJFrame("ichigo",1).body});
 await p.addInitScript(()=>{
  const media={audio:[],fx:[],paintCount:0,p2Inputs:[],keys:[],guardPaint:[],zhaoPaint:[],zhao1Paint:[],sakuraJ1Paint:[],sakuraSkill2Paint:[],sasukeJ2Paint:[],sasukeJ3Paint:[],sakuraJ3Paint:[],sasukeUpperJPaint:[],sasukeZhao3Paint:[],sasukeDownJPaint:[],sasukeShockPaint:[],sasukeShockTintPaint:[],sasukeBishaPaint:[],sasukeFacePaint:[],sasukeBishaFlashPaint:[],enhancedKoBgPaint:[]},started=new WeakMap();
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
    if(im.width===132&&im.height===550&&args.length===8)media.sasukeDownJPaint.push({...snap(),source:args.slice(0,4)});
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
   rows.push({tick:g.tick,round:g.round,time:g.time,freeze:g.freeze,phase:g.phase,settle:sasukeBishaFatal?g.settle:undefined,p1:g.p1,p2:g.p2,score:g.score,decision:g.decisions?.at(-1),reason:g.reason,shock:g.sasukeUpJShock});
   for(const h of g.contacts??[])contacts.set([h.round,h.tick,h.frame,h.attacker,h.target].join(":"),h);
   const land=[...contacts.values()].find(h=>h.attacker==="p2"&&h.target==="p1"&&h.sourceAction===(zhao3Trial?"sasuke-down-j":sasukeBishaHeavy?"sasuke-bisha":upperJ?"sasuke-up-j":j3?"sakura-j3":sj3?"sasuke-j3":j2?"sasuke-j2":"sasuke-zhao1"));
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
    const hits=[...contacts.values()],ours=hits.filter(h=>h.attacker==="p1"),skill=zhao3Trial?g.p2.active==="sasuke-down-j"||hits.some(h=>h.sourceAction==="sasuke-down-j"):sasukeBishaTrial?g.p2.active==="sasuke-up-j"||g.p2.active==="sasuke-bisha":upperJ?g.p2.active==="sasuke-up-j"||hits.some(h=>h.sourceAction==="sasuke-up-j"):j3?["j1","j2","j3"].includes(g.p2.pose)||hits.some(h=>h.sourceAction==="sakura-j3"):j2?g.p2.pose==="j1"||g.p2.pose==="j2"||sj3&&g.p2.pose==="j3"||hits.some(h=>h.sourceAction==="sasuke-j2"):hits.some(h=>h.sourceAction==="sasuke-zhao1")||g.p2.active==="sasuke-zhao1";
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
      if(g.p1.x>98)await hold("KeyA");else await hold(null);await update(16);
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
  const report={status,scope:zhao3Trial?"controlled original Sasuke S+J, stationary opposite face, physical A/D/J; no state injection, not natural RNG":zhao3LeftWalkTrial?"controlled original Sasuke W+U chasing left target still physically walking on F460; no state injection, not natural RNG":zhao3WalkTrial?"controlled real ordinary Sasuke W+U same-direction forward chase, physical A/D/J; no state injection, not natural RNG":upperJSameFacing?"controlled real ordinary Sasuke W+J same-direction forward chase, physical A/D/J; no state injection, not natural RNG":zhao3Trial?"controlled genuine Sasuke zhao3 F454 original source lottery, physical A/D/J; no state injection, not natural RNG":sasukeBishaFatal?"controlled legal two Sasuke W+J and physical J charge with matched native option 50%/30s COM1; no actor, HP/Qi/clock injection":sasukeBishaTrial?"controlled original Sasuke I startup after real W+J charge, native 100% life/60s COM1; no actor or HP/Qi/clock injection":sj3SameFacing?"controlled original Sasuke J1→J2→J3 source lotteries, real right-wall same-facing; no combat state injection":upperJOpen?"controlled original Sasuke W+J source lottery, ordinary open ground input; no combat state injection":upperJ?"controlled original Sasuke W+J source lottery, near-wall normal ground input; no combat state injection":sj3Wall?"controlled original Sasuke J1→J2→J3 source lotteries, real left wall; no combat state injection":sj3?"controlled native Sasuke J1→J2→J3 source lotteries, no combat state injection":j3?"controlled native Sakura J1→J2→J3 left-wall source follow, no combat state injection":j2?"controlled native ordinary Sasuke J1→J2 source follow; not natural RNG, no combat state injection":"controlled legal same-facing ordinary Sasuke zhao1; not natural RNG, no combat state injection",settings,mission,control,done:done?{tick:done.tick,p1:done.p1,p2:done.p2,score:done.score}:null,phase:current.a?.phase,sourceStop,reason:latest?.reason,notice:current.notice,contacts:[...contacts.values()],rows,inputs,media:evidence,errors,external};await save(report);
  assert(control.skill&&control.mission===1);
  assert(control.skill.p1.pose==="idle"&&control.skill.p2.pose==="idle"&&control.skill.p1.facing===1&&control.skill.p2.facing===-1);
  if(status!=="PASS")process.exitCode=2;
  else {
    const cast=rows.filter(r=>r.p2.active==="sasuke-down-j"),first=cast[0],hits=[...contacts.values()].filter(h=>h.sourceAction==="sasuke-down-j");
    assert(first?.p2.frame===269&&cast.some(r=>r.p2.frame===270&&Math.abs(r.p2.qi-first.p2.qi-10)<1e-6));
    assert(cast.some(r=>r.p2.frame===277&&r.p2.steel===true&&r.p2.shadow===true));
    assert(cast.some(r=>r.p2.frame===287&&r.p2.steel===false&&r.p2.actionState===40));
    assert.equal(hits.length,1);const h=hits[0];assert.deepEqual([h.frame,h.hitVO.power,h.hitType,h.hpBefore,h.hpAfter,h.wall,h.recoil],[279,110,9,control.skill.p1.hp,control.skill.p1.hp-110,false,null]);
    assert.deepEqual(h.hurtVelocity,{x:-6,y:0});assert(rows.find(r=>r.tick===h.tick)?.freeze===24);
    assert(evidence.sasukeDownJPaint.length>0&&evidence.sasukeShockPaint.some(x=>x.symbol===701)&&evidence.sasukeShockPaint.some(x=>x.symbol===131));
    const pcm=evidence.audio.filter(x=>x.phase==="candidate-active"&&x.event==="start"&&x.running&&x.tick>=first.tick);
    assert(pcm.some(x=>x.samples===20700&&x.rate===44100&&x.channels===2));assert(pcm.some(x=>x.samples===8261&&x.rate===22050&&x.channels===2));assert.equal(pcm.filter(x=>x.samples===17792&&x.rate===22050&&x.channels===1).length,1);
    assert(done&&done.p1.frame===1&&done.p2.frame===1&&done.p1.hp===h.hpAfter);assert(Math.abs(done.p1.qi-control.skill.p1.qi-8.8)<1e-6&&Math.abs(done.p2.qi-control.skill.p2.qi-25)<1e-6);
  }
 }
}finally{await browser.close();}
