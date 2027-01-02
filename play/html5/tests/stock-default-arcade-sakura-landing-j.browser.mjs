// Controlled replay of natural first-stage stops. Original menu, LIFE50/TIME30/COM1.
// BVN_SASUKE_GUARD_REPLAY=1 replays the ordinary Sasuke guard stop.
// Select the Sakura landing J route by default or the stationary 招2 grant with
// BVN_SAKURA_REPLAY=zhao2. No actor, HP, storage, timer or mission mutation.
import {installSasukeGuardReplay,replaySasukeGuard} from "./helpers/arcade-sasuke-guard.mjs";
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
const nativeAirJTrial=process.env.BVN_SAKURA_REPLAY==="native-air-j";
const skill2AirJTrial=process.env.BVN_SAKURA_REPLAY==="skill2-air-j",skill2InterruptTrial=process.env.BVN_SAKURA_REPLAY==="skill2-interruption",fatalSkill2Trial=process.env.BVN_SAKURA_REPLAY==="skill2-f323-fatal",guardZhao2Trial=process.env.BVN_SAKURA_REPLAY==="guard-zhao2",airMoveTrial=process.env.BVN_SAKURA_REPLAY==="skill2-air-move",interruption=process.env.BVN_SAKURA_REPLAY==="zhao1-interruption",zhao2Wall=process.env.BVN_SAKURA_REPLAY==="zhao2-wall",skill2SecondWall=process.env.BVN_SAKURA_REPLAY==="skill2-second-wall",skill2Wall=skill2AirJTrial||skill2SecondWall||process.env.BVN_SAKURA_REPLAY==="skill2-wall",recover=process.env.BVN_SAKURA_REPLAY==="hurt-zhao2",zhao2=nativeAirJTrial||guardZhao2Trial||zhao2Wall||recover||process.env.BVN_SAKURA_REPLAY==="zhao2",zhao1=interruption||process.env.BVN_SAKURA_REPLAY==="zhao1";
const sasuke=process.env.BVN_SASUKE_GUARD_REPLAY==="1";
const reportPath=sasuke?process.env.BVN_SASUKE_GUARD_REPORT:process.env.BVN_ARCADE_SAKURA_LANDING_REPORT;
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
 const skillLine=lines.findIndex(l=>l.includes('for(const k of available)if(sample(k,'))+1,attackLine=lines.findIndex(l=>l.includes('sample("attack"'))+1,moveLine=lines.findIndex(l=>l.includes('const pursue=moveFrame<60||sample("move"'))+1,dashLine=lines.findIndex(l=>l.includes('const dash=sample("dash"'))+1,jumpLine=lines.findIndex(l=>l.includes('const jump=sample("jump"'))+1,defenseLine=lines.findIndex(l=>l.includes('sample("heldDefense"'))+1;assert(skillLine>0&&attackLine>0&&moveLine>0&&dashLine>0&&defenseLine>0);
 if(sasuke)await installSasukeGuardReplay(p,lines);
 else await p.addInitScript(({skillLine,attackLine,moveLine,dashLine,defenseLine,jumpLine,nativeAirJTrial,skill2AirJTrial,skill2InterruptTrial,fatalSkill2Trial,guardZhao2Trial,range,attackRange,body,zhao2,zhao1,recover,skill2Wall,skill2SecondWall,zhao2Wall,interruption,airMoveTrial})=>{
  Error.stackTraceLimit=50;const native=Math.random,c={mission:0,move:0,blocked:0,skill:null,landing:null,dash:null,guard:null,air:null,attacks:[],follows:[],arm:false};let tick=-1,k=0;
  const rect=(r,a)=>({left:a.x+(a.facing===1?r.x:-r.x-r.width),right:a.x+(a.facing===1?r.x+r.width:-r.x),top:a.y+r.y,bottom:a.y+r.y+r.height});
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  addEventListener("keydown",ev=>{if(skill2InterruptTrial&&ev.code==="KeyJ"&&c.attacks.length){c.arm=true;c.armTick=window.bvnStockCandidateIntro?.ground?.tick;}},true);
  Math.random=()=>{const stack=Error().stack??"";
   if(stack.includes("initSingle")&&!c.mission){c.mission++;return .5;}
   const a=window.bvnStockArcadeEvidence,g=window.bvnStockCandidateIntro?.ground;
   if(a?.phase!=="candidate-active"||a.mission?.index!==0||a.mission?.p2.fighter!=="sakura"||!stack.includes("sampleArcadeCandidateNeutral"))return native();
   if(guardZhao2Trial&&!c.dash&&g?.tick>=5&&g.tick<=7&&g.p2.x-g.p1.x>200&&g.p2.facing===-g.p1.facing&&stack.includes("stock-arcade-candidate-ai.mjs:"+dashLine+":")){
    c.dash={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
   }
   if(guardZhao2Trial&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+defenseLine+":")){
    if(!c.guard&&g.tick===45&&g.p1.pose==="attack"&&g.p1.frame>=137&&g.p2.pose==="idle"&&g.p1.x>g.p2.x){
     c.guard={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
    }
    if(c.guard&&!c.skill&&g.p2.pose==="guard")return .001;
   }
   if(nativeAirJTrial&&c.skill&&g){
    if(stack.includes("stock-arcade-candidate-ai.mjs:"+moveLine+":")&&g.p1.active==="suigetsu-hurt")return .04;
    if(!c.jump&&stack.includes("stock-arcade-candidate-ai.mjs:"+jumpLine+":")&&((g.p2.frame===1&&g.p2.pose==="idle")||g.p2.frame>=10&&g.p2.frame<=22&&g.p2.pose==="walk")&&g.p2.grounded&&g.p1.active==="suigetsu-hurt"&&g.p1.inAir&&g.p1.y<g.p2.y-50&&g.p1.hittable&&g.p2.facing===-1&&g.p1.x<g.p2.x&&g.contacts.some(h=>h.sourceAction==="sakura-zhao2"&&h.window===425)){
      c.jump={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
    }
    if(!c.air&&c.jump&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")&&g.p2.frame===53&&g.p2.inAir&&g.p2.pose==="jump"&&g.p2.facing===-1&&g.p1.frame===784&&g.p1.active==="suigetsu-hurt"&&g.p1.hittable&&g.p1.hitGap===0&&g.p1.isTouchSide&&g.p2.y<g.p1.y&&g.p2.x>g.p1.x&&g.p2.x-g.p1.x<=45){
      c.air={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
    }
   }
   if(skill2AirJTrial&&!c.air&&c.skill&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")&&g.p2.active==="sakura-skill2"&&[346,63].includes(g.p2.frame)&&g.p2.inAir&&g.p2.hittable&&g.p2.facing===-1&&g.p2.isTouchSide&&g.p1.frame===784&&g.p1.hittable&&g.p1.hitGap===0&&[17,18].includes(g.p1.hurtAge)&&g.p1.hurtHold===18&&g.p1.isTouchSide&&g.p2.y<g.p1.y&&g.contacts.some(h=>h.sourceAction==="sakura-skill2"&&h.window===329&&h.wall===true)){
     c.air={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
   }
   if(skill2InterruptTrial&&!c.attacks.length&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=75&&g.p1.x<=125&&g.p2.x>g.p1.x&&g.p2.x-g.p1.x>=16&&g.p2.x-g.p1.x<=43&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===-1&&overlaps(rect(attackRange,g.p2),rect(body,g.p1))){
     c.attacks.push({tick:g.tick,p1:g.p1,p2:g.p2,roll:.001});return .001;
   }
   if(fatalSkill2Trial&&!c.skill&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")){
    if(c.follows.length<2&&g.p2.pose==="j1"&&g.p2.frame>=164&&g.p2.frame<=170&&g.p1.pose==="hurt"&&[470,400].includes(g.p1.hp)){
     c.follows.push({tick:g.tick,p1:g.p1,p2:g.p2,roll:.001});return .001;
    }
    const gap=Math.abs(g.p2.x-g.p1.x);
    if(g.p1.hp>60&&g.p1.hittable&&g.p2.hittable&&["idle","walk"].includes(g.p1.pose)&&["idle","walk"].includes(g.p2.pose)&&g.p2.facing===Math.sign(g.p1.x-g.p2.x)&&g.p1.facing===-g.p2.facing&&gap>=17&&gap<=45&&overlaps(rect(attackRange,g.p2),rect(body,g.p1))){
     c.attacks.push({tick:g.tick,p1:g.p1,p2:g.p2,roll:.001});return .001;
    }
   }
   if(!guardZhao2Trial&&stack.includes("stock-arcade-candidate-ai.mjs:"+moveLine+":")&&!c.skill){c.move++;return skill2InterruptTrial&&c.attacks.length?.95:.04;}
   if(stack.includes("stock-arcade-candidate-ai.mjs:"+skillLine+":")&&g){if(tick!==g.tick){tick=g.tick;k=0;}k++;
    if(skill2InterruptTrial&&!c.skill&&c.arm&&g.tick-c.armTick<=8&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.x>=35&&g.p1.x<=110&&g.p2.x>g.p1.x+20&&g.p2.x<g.p1.x+65&&g.p1.facing===1&&g.p2.facing===-1&&k===2&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(fatalSkill2Trial&&!c.skill&&g.p1.hp===60&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.x>=70&&g.p1.x<=850&&g.p2.x>g.p1.x+23&&g.p2.x<g.p1.x+45&&g.p1.facing===1&&g.p2.facing===-1&&k===2&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(guardZhao2Trial&&!c.skill&&c.guard&&g.tick>=51&&g.p2.pose==="guard"&&g.p2.frame>=910&&g.p2.frame<=911&&g.p1.x>g.p2.x&&g.p1.facing===-1&&g.p2.facing===1&&g.p1.hp===500&&g.p2.hp===500&&g.p1.hittable&&g.p2.hittable&&k===2&&overlaps(rect(range,g.p2),rect(body,g.p1))){
       c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
    }
    if(airMoveTrial&&!c.skill&&g.p1.x>=305&&g.p1.x<=760&&g.p1.pose==="walk"&&g.p2.pose==="walk"&&g.p1.facing===-1&&g.p2.facing===-1&&g.p2.x-g.p1.x>=49&&g.p2.x-g.p1.x<=70&&g.p1.y===570&&g.p2.y===570&&g.p1.hittable&&g.p2.hittable&&k===1&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(interruption&&!c.skill&&g.p1.x>=970&&g.p2.x>=970&&Math.abs(g.p2.x-g.p1.x)<25&&g.p2.facing===-1&&g.p1.hittable&&g.p2.hittable&&["idle","walk"].includes(g.p1.pose)&&["idle","walk"].includes(g.p2.pose)&&k===(g.p2.pose==="walk"?2:3)&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(recover&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length===1&&g.p2.pose==="hurt"&&g.p2.frame===939&&g.p2.age===12&&g.p2.hitGap===0&&["idle","walk"].includes(g.p1.pose)&&k===4&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(zhao2Wall&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.isTouchSide===true&&g.p1.x===10&&g.p2.x>g.p1.x+15&&g.p2.x<g.p1.x+45&&g.p1.facing===1&&g.p2.facing===-1&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.bodyFrame===1&&g.p2.bodyFrame===1&&g.p1.hittable&&g.p2.hittable&&k===4&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(skill2Wall&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x>=(skill2SecondWall?49:76)&&g.p1.x<=(skill2SecondWall?58:85)&&g.p2.x>g.p1.x+27&&g.p2.x<g.p1.x+40&&g.p1.facing===1&&g.p2.facing===-1&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&k===2&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
    if(!skill2InterruptTrial&&!fatalSkill2Trial&&!guardZhao2Trial&&!airMoveTrial&&!interruption&&!zhao2Wall&&!skill2Wall&&!recover&&!c.skill&&g.contacts.filter(h=>h.attacker==="p1").length>=2&&g.p1.x<=110&&g.p1.x>=55&&g.p2.x>g.p1.x&&g.p2.facing===-1&&(zhao2?g.p1.pose==="idle"&&g.p2.pose==="idle"&&k===4:zhao1?["idle","walk"].includes(g.p1.pose)&&["idle","walk"].includes(g.p2.pose)&&k===(g.p2.pose==="walk"?2:3):g.p1.facing===-1&&["idle","walk"].includes(g.p1.pose)&&["idle","walk"].includes(g.p2.pose)&&k===(g.p2.pose==="walk"?1:2))&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}}
   if(!skill2InterruptTrial&&!airMoveTrial&&!skill2Wall&&!zhao2&&!zhao1&&stack.includes("stock-arcade-candidate-ai.mjs:"+attackLine+":")&&g&&c.skill&&!c.landing&&g.p2.active==="sakura-skill2"&&g.p2.frame===71&&g.p2.grounded===true&&g.p1.pose==="idle"&&g.p1.x<=11&&g.p2.facing===-1){c.landing={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}
   c.blocked++;return .95;
  };Object.defineProperty(window,"__sakuraLandingControl",{get:()=>c});
 },{skillLine,attackLine,moveLine,dashLine,defenseLine,jumpLine,nativeAirJTrial,skill2AirJTrial,skill2InterruptTrial,fatalSkill2Trial,guardZhao2Trial,zhao2,zhao1,recover,skill2Wall,skill2SecondWall,zhao2Wall,interruption,airMoveTrial,range:readArcadeCandidateNeutralGrant("sakura",zhao1?"zhao1":zhao2?"zhao2":"skill2").body,attackRange:readArcadeCandidateNeutralGrant("sakura","attack").body,body:readStockFirstJFrame("ichigo",1).body});
 await p.addInitScript(()=>{
  const media={audio:[],fx:[],paintCount:0,p2Inputs:[],keys:[],guardPaint:[],zhaoPaint:[],zhao1Paint:[],sakuraJ1Paint:[],sakuraSkill2Paint:[],sakuraAirJPaint:[],sakuraFallPaint:[]},started=new WeakMap();
  const snap=()=>{
   const a=window.bvnStockArcadeEvidence,c=window.bvnStockCandidateIntro?.ground,n=window.bvnLocalDuelEvidence?.rows?.at(-1),r=c??n;
   return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   const ret=Reflect.apply(draw,this,[im,...args]);
   if(this.canvas.id==="duel"){
    media.paintCount++;
    if(im.width===47&&im.height===115&&args.length===8)media.guardPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===152&&im.height===1358&&args.length===8)media.zhao1Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===444&&im.height===4815&&args.length===8)media.zhaoPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===52&&im.height===565&&args.length===8)media.sakuraAirJPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===52&&im.height===205&&args.length===8)media.sakuraJ1Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===161&&im.height===1471&&args.length===8)media.sakuraSkill2Paint.push({...snap(),source:args.slice(0,4)});
    if(im.width===47&&im.height===786&&args.length===8)media.sakuraFallPaint.push({...snap(),source:args.slice(0,4)});
    if(this.globalCompositeOperation==="lighter"&&args.length===8){
     const symbol=({"162x1135":603,"116x605":519,"59x184":662,"197x1773":651})[im.width+"x"+im.height];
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
 for(let i=0;i<4;i++)await p.keyboard.press("s");
 await p.keyboard.press("a");await p.keyboard.press("s");await p.keyboard.press("a");await p.clock.runFor(32);
 w=await read();assert.deepEqual([w.t.settings.focus,w.t.settings.values.fightTime],[5,30]);
 // Exported title values intentionally omit fighterHP; the real emitted
 // settings-value event proves the UI changed it, followed by persisted APPLY.
 assert.equal(w.t.settings.events.filter(e=>e.key==="fighterHP"&&e.type==="settings-value").at(-1)?.value,.5);
 assert.deepEqual(await prefs(),prior);
 for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(32);
 const applied=await prefs();assert.deepEqual(applied,["0.5","30","1"]);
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
 assert.equal(mission.p2.fighter,sasuke?"sasuke":"sakura");console.error("One controlled original roster draw:",mission.p2.fighter);
 w=await wait(r=>r.a?.phase===activePhase||boundary(r),"original selected opponent first opening");
 if(w.a.phase!==activePhase){
  await save({status:"BOUNDARY",settings,mission,arcade:w.a,notice:w.notice,sourceStop,reason:w.c?.ground?.reason??w.n?.last?.cpu?.reason??null,errors,external});
  process.exitCode=2;
 }else if(sasuke){
  assert.equal(w.a.loaded.jobs,6);
  await replaySasukeGuard({p,read,check,boundary,save,settings,mission,stop:()=>sourceStop});
  check();assert.deepEqual(external,[]);assert.deepEqual(await prefs(),applied);
 }else{
  assert.equal(w.a.loaded.jobs,6);
  if(naruto)assert.deepEqual([w.n.scope,w.n.mode,w.n.scene],["stock-mode20-naruto-first-stage",20,"muyecun"]);
  else assert.equal(w.c.id,mission.p2.fighter);
  let current=w,latest=null,held=null,elapsed=0,jWait=0,done=null,wallReached=false,retreatFromWall=false,jIssued=false,airRetreat=false;
  const rows=[],contacts=new Map(),inputs=[];
  const observe=g=>{if(!g?.p1||!g?.p2)return;latest=g;if(rows.at(-1)?.tick===g.tick)return;
   assert.deepEqual([g.p1.id,g.p2.id],["ichigo","sakura"]);
   rows.push({tick:g.tick,round:g.round,time:g.time,freeze:g.freeze,phase:g.phase,settle:fatalSkill2Trial?g.settle:undefined,p1:g.p1,p2:g.p2,score:g.score,decision:g.decisions?.at(-1),reason:g.reason,...(skill2Wall||zhao2Wall?{heavy:g.sakuraSkill2Heavy}: {}),...(interruption?{shots:g.sakuraShots,shadows:g.sakuraShadows}: {})});
   for(const h of g.contacts??[])contacts.set([h.round,h.tick,h.frame,h.attacker,h.target].join(":"),h);
   if(fatalSkill2Trial&&g.round===2&&g.phase==="battle"&&g.p1.hp===500&&g.p2.hp===500&&g.p1.hittable&&g.p2.hittable&&rows.some(r=>r.phase==="ko-result"&&r.p1.hp===0)){done=g;return;}
   if(guardZhao2Trial&&g.p2.frame===1&&g.p2.pose==="idle"&&g.p1.frame===1&&g.p1.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&rows.some(r=>r.p2.active==="sakura-zhao2")&&!g.freeze){done=g;return;}
   if(nativeAirJTrial&&g.p1.frame===1&&g.p2.frame===1&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.grounded&&g.p2.grounded&&g.p1.y===570&&g.p2.y===570&&g.p1.hittable&&g.p2.hittable&&!g.freeze&&rows.some(r=>r.p2.active==="sakura-air-j"&&r.p2.frame===85)){done=g;return;}
   if(airMoveTrial&&g.p2.frame===1&&g.p2.pose==="idle"&&g.p2.grounded&&g.p2.y===570&&rows.some(r=>r.p2.frame===63&&r.decision?.action==="air-move")&&rows.some(r=>r.p2.frame===68)&&!g.freeze){done=g;return;}
   const land=[...contacts.values()].find(h=>(nativeAirJTrial||skill2AirJTrial)?h.sourceAction==="sakura-air-j":skill2InterruptTrial?h.sourceAction==="sakura-skill2-interruption":interruption?h.sourceAction==="sakura-zhao1-interruption":h.attacker==="p2"&&h.target==="p1"&&(skill2Wall?h.sourceAction==="sakura-skill2"&&h.window===(skill2SecondWall?323:329):zhao1?h.sourceAction==="sakura-zhao1":zhao2?h.sourceAction==="sakura-zhao2":[162,163].includes(h.frame)));
   if(!fatalSkill2Trial&&land&&(!zhao1||g.sakuraShots?.length===0)&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.frame===1&&g.p2.frame===1&&!g.freeze)done=g;
  };
  async function update(ms){if(ms){await p.clock.runFor(ms);elapsed+=ms;}current=await read();check();observe(current.c?.ground);return current;}
  async function hold(key){if(held===key)return;if(held)await p.keyboard.up(held);held=key;if(key)await p.keyboard.down(key);inputs.push({elapsed,tick:latest?.tick,key});}
  const neutral=a=>a.hp>0&&!a.inAir&&[0,undefined].includes(a.actionState)&&["walk","idle"].includes(a.pose);
  const pulseJ=async()=>{await hold("KeyJ");await update(34);await hold(null);if(!boundary(current))await update(34);};
  try{
   await update(guardZhao2Trial?0:16);
   if(guardZhao2Trial){
     const until=async t=>{for(let i=0;i<240&&(latest?.tick??0)<t&&!boundary(current)&&!sourceStop;i++)await update(4);if(!boundary(current)&&!sourceStop)assert.equal(latest.tick,t);};
     for(const [t,key] of [[1,"KeyD"],[24,"KeyJ"],[26,null],[48,"KeyA"],[50,null],[52,"KeyJ"],[54,null]]){
       await until(t);if(boundary(current)||sourceStop)break;await hold(key);
     }
   }
   for(let i=0;i<(fatalSkill2Trial?3500:1600)&&!done&&!boundary(current)&&!latest?.reason&&!sourceStop;i++){
    if(nativeAirJTrial&&latest?.tick>500&&!rows.some(r=>r.p2.active==="sakura-air-j"))break;
    const g=latest;if(!g||g.phase!=="battle"||g.freeze){await hold(null);await update(g?.freeze?16:33);continue;}
    if(jWait>0)jWait--;
    if(fatalSkill2Trial){
     if(!neutral(g.p1)||!["idle","walk"].includes(g.p2.pose)||g.p2.active==="sakura-skill2"){await hold(null);await update(16);continue;}
     const dx=g.p2.x-g.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA";
     if(g.p1.hp===60&&g.p1.x<70){await hold("KeyD");await update(16);continue;}
     if(g.p1.hp===60&&g.p2.x<g.p1.x){await hold("KeyA");await update(16);continue;}
     if(gap>30||g.p1.facing!==Math.sign(dx))await hold(toward);else await hold(null);
     await update(gap>85?48:16);
     if(i%120===0)console.error("Sakura F323 charge",i,g.tick,g.p1.hp,g.p2.hp,g.p1.x,g.p2.x,g.p1.pose,g.p2.pose);
     continue;
    }
    if(skill2InterruptTrial){
      const control=await p.evaluate(()=>window.__sakuraLandingControl);
      const hits=[...contacts.values()],ours=hits.filter(h=>h.attacker==="p1");
      if(control.skill){
        if(!jIssued&&neutral(g.p1)&&g.p2.frame===1&&g.decisions?.at(-1)?.action==="skill2"){jIssued=true;await pulseJ();continue;}
        if(!jIssued&&neutral(g.p1)&&g.p2.frame===1){await hold(null);await update(4);continue;}
        await hold(null);await update(16);continue;
      }
      if(!neutral(g.p1)){await hold(null);await update(16);continue;}
      const dx=g.p2.x-g.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA";
      if(ours.length<2){
        if(!jWait&&gap<=49&&g.p1.facing===Math.sign(dx)&&!g.p2.inAir&&["walk","idle"].includes(g.p2.pose)){await pulseJ();jWait=3;continue;}
        if(gap>43||g.p1.facing!==Math.sign(dx)){await hold(toward);await update(gap>85?65:25);}else{await hold(null);await update(33);}
      }else if(!hits.some(h=>h.attacker==="p2")){
        if(g.p1.x>100)await hold("KeyA");else if(g.p1.facing!==Math.sign(dx)||gap>45)await hold(toward);else await hold(null);await update(16);
      }else if(!jIssued&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.facing===1&&g.p2.facing===-1&&dx>=22&&dx<=50){if(!control.arm){await p.evaluate(()=>{const c=window.__sakuraLandingControl;c.arm=true;c.armTick=window.bvnStockCandidateIntro.ground.tick;});}await hold(null);await update(4);}
      else {await hold(null);await update(16);}
      continue;
    }
    if(guardZhao2Trial){if(g.tick>180&&!rows.some(r=>r.p2.active==="sakura-zhao2"))break;await hold(null);await update(16);continue;}
    if(airMoveTrial){
      const control=await p.evaluate(()=>window.__sakuraLandingControl);
      if(control.skill){
        await hold(g.p2.frame===63||g.p2.frame>=68&&g.p2.frame<=73||rows.some(r=>r.p2.frame===63)?null:"KeyA");await update(16);continue;
      }
      if(g.p2.x-g.p1.x<65)airRetreat=true;
      await hold(airRetreat?"KeyA":"KeyD");await update(16);continue;
    }
    if(interruption){
      const c=await p.evaluate(()=>window.__sakuraLandingControl);
      if(c.skill){
        if(!jIssued&&g.p2.active==="sakura-zhao1"&&g.p2.frame<=361&&neutral(g.p1)){
          if(g.p1.facing!==1){await hold("KeyD");await update(16);continue;}
          if(g.p2.frame>=360){await hold(null);jIssued=true;await pulseJ();continue;}
        }
        await hold(null);await update(16);continue;
      }
      // Move to the real right edge and turn/cross by ordinary physical input.
      // The controlled source U lottery can only win for an existing warm pair.
      if(g.p1.x>=988)retreatFromWall=true;
      if(g.p1.x<=970&&retreatFromWall)retreatFromWall=false;
      await hold(retreatFromWall?"KeyA":"KeyD");await update(16);continue;
    }
    const hits=[...contacts.values()],ours=hits.filter(h=>h.attacker==="p1"),skill=zhao1?hits.some(h=>h.sourceAction==="sakura-zhao1")||g.p2.active==="sakura-zhao1"||g.sakuraShots?.length:zhao2?hits.some(h=>h.sourceAction==="sakura-zhao2")||g.p2.active==="sakura-zhao2":hits.some(h=>h.sourceAction==="sakura-skill2")||g.p2.active==="sakura-skill2";
    if(!neutral(g.p1)||skill){await hold(null);await update(16);continue;}
    const dx=g.p2.x-g.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA";
    if(ours.length<(recover?1:2)){
      if(!jWait&&gap<=(recover?44:49)&&(!recover||g.p2.pose==="idle")&&g.p1.facing===Math.sign(dx)&&!g.p2.inAir&&["walk","idle"].includes(g.p2.pose)){await pulseJ();jWait=3;continue;}
      if(gap>43||g.p1.facing!==Math.sign(dx)){await hold(toward);await update(gap>85?65:25);}else{await hold(null);await update(33);}
    }else if(zhao2Wall){
      wallReached||=g.p1.x<=10&&g.p1.isTouchSide===true;
      await hold(wallReached?null:"KeyA");await update(16);
    }else{if(g.p1.x>=(skill2SecondWall?56:skill2Wall?83:90)&&gap<(recover?85:150))await hold(recover&&dx<0?"KeyD":"KeyA");else await hold(null);await update(16);}
   }
  }finally{await hold(null);}
  await update(0);assert.deepEqual(await prefs(),applied);assert.deepEqual(external,[]);check();
  const evidence=await p.evaluate(()=>window.__firstNaturalMedia),control=await p.evaluate(()=>window.__sakuraLandingControl);
  assert.deepEqual(evidence.p2Inputs,[]);assert(evidence.keys.every(k=>["KeyA","KeyD","KeyJ"].includes(k.code)));
  const status=boundary(current)||latest?.reason||sourceStop?"BOUNDARY":done?"PASS":"INCONCLUSIVE";
  const report={status,scope:nativeAirJTrial?"controlled genuine Sakura zhao2 then ordinary rise jump sampled air J; physical A/D/J, no actor state injection":skill2AirJTrial?"controlled original Sakura W+J real left-wall F329 then F63 authorized air J lottery, physical A/D/J; no state injection":skill2InterruptTrial?"controlled true ordinary Sakura W+J prehit and Ichigo physical J1, no state injection":fatalSkill2Trial?"controlled genuine Sakura J chain damage to HP60 then original W+J F315 to F323, no state injection":guardZhao2Trial?"controlled original Sakura defense to zhao2, real source dash/guard and physical D/J/A/J by world tick; no state injection":airMoveTrial?"controlled original Sakura W+J whiff → F63 horizontal air steering and real landing, legal native footwork; no state injection or natural RNG claim":interruption?"controlled actual Sakura prethrow U interruption by physical J, true right wall; no combat state injection or natural RNG claim":zhao2Wall?"controlled actual Sakura zhao2 against warm ground F1 true left wall, no combat state injection or natural RNG claim":skill2SecondWall?"controlled actual Sakura W+J F323 warmed airborne near left wall; no combat state injection or natural RNG claim":skill2Wall?"controlled actual Sakura W+J F329 warmed airborne near left wall; no combat state injection or natural RNG claim":recover?"controlled original retained-idle Sakura hurt→招2; no combat state injection, not natural RNG":zhao1?"controlled new legal Sakura zhao1 replay, no combat state injection; not prior Cloud RNG":zhao2?"controlled Sakura zhao2, no combat state injection":"one legal controlled native Sakura roster and two selected original AI rolls; not natural RNG",settings,mission,control,done:done?{tick:done.tick,p1:done.p1,p2:done.p2,score:done.score}:null,phase:current.a?.phase,sourceStop,reason:latest?.reason,notice:current.notice,contacts:[...contacts.values()],rows,inputs,media:evidence,errors,external};await save(report);
  if(status!=="PASS"){process.exitCode=2;}
  else if(nativeAirJTrial){
   assert(control.skill&&control.jump&&control.air&&done);
   assert.equal(control.mission,1);assert.equal(control.air.p2.frame,53);assert.equal(control.air.p2.jump.phase,"rise");assert.equal(control.air.p2.jump.jumpTimes,1);
   assert.equal(control.air.p1.frame,784);assert.equal(control.air.p1.hurtHold,24);assert.equal(control.air.p1.hitGap,0);assert(control.air.p1.isTouchSide&&control.air.p1.hittable&&control.air.p2.y<control.air.p1.y);
   const cast=rows.filter(r=>r.p2.active==="sakura-air-j");
   const hitWindow=cast.filter(r=>[85,86].includes(r.p2.frame));assert(hitWindow.length>=3&&hitWindow.every(r=>!r.p1.hittable&&r.p1.bodyFrame===null&&[69,75].includes(r.p1.frame)),"source target already invulnerable in fall/landing");
   assert.deepEqual([...new Set(cast.filter(r=>r.p2.frame>=80).map(r=>r.p2.frame))],Array.from({length:12},(_,i)=>80+i));
   assert(cast.some(r=>r.p2.frame===63)&&cast.some(r=>r.p2.frame===68));
   assert.equal([...contacts.values()].filter(h=>h.sourceAction==="sakura-air-j").length,0,"original whiff must not manufacture a hit");
   assert.deepEqual([done.p1.hp,done.p2.hp,done.score,done.p2.y],[440,420,64,570]);
   assert(evidence.sakuraAirJPaint.some(v=>v.tick>=cast[0].tick)&&evidence.sakuraFallPaint.some(v=>v.tick>=cast[0].tick));
   assert.equal(evidence.audio.filter(v=>v.event==="start"&&v.running&&!v.loop&&v.samples===5286&&v.rate===44100&&v.tick>=control.air.tick).length,1);
  }else if(skill2AirJTrial){
   assert(control.skill&&control.air&&control.mission===1&&done);
   const hits=[...contacts.values()],air=hits.filter(h=>h.sourceAction==="sakura-air-j");assert.equal(air.length,1);
   const h=air[0],at=rows.find(r=>r.tick===h.tick),pre=rows.findLast(r=>r.tick<h.tick);
   assert(hits.some(r=>r.sourceAction==="sakura-skill2"&&r.window===329&&r.wall===true&&r.tick<h.tick));
   assert.deepEqual([h.frame,h.hpBefore,h.hpAfter,h.hitType,h.wall,h.recoil],[85,380,340,2,false,null]);
   assert.deepEqual(h.hitVO,{id:"tk",power:40,hitType:2,hitx:4,hity:8,hurtTime:500,hurtType:0,isBreakDef:false});
   assert.deepEqual(h.hurtVelocity,{x:-4,y:8});assert.equal(at.freeze,3);
   assert(Math.abs(at.p1.qi-pre.p1.qi-3.2)<1e-8&&Math.abs(at.p2.qi-pre.p2.qi-6.8)<1e-8);
   assert(rows.some(r=>r.p2.frame===80&&r.p2.pose==="attack"&&r.p2.inAir));
   assert(rows.some(r=>r.p2.frame===82&&r.p2.grounded));
   assert(rows.some(r=>r.tick>h.tick&&r.p2.frame===91)&&rows.some(r=>r.tick>h.tick&&r.p2.frame===68));
   assert(evidence.sakuraAirJPaint.length>=20&&evidence.fx.some(r=>r.symbol===662&&r.tick===h.tick));
   assert.equal(evidence.audio.filter(r=>r.event==="start"&&r.samples===5286&&r.rate===44100&&r.tick>=control.air.tick).length,1);
   assert(evidence.audio.some(r=>r.event==="start"&&r.tick===h.tick&&r.samples===16128&&r.rate===22050));
   assert(done.p1.hp===340&&done.p2.hp===420&&done.p1.frame===1&&done.p2.frame===1&&done.p1.hittable&&done.p2.hittable);
  }
  else if(skill2InterruptTrial){
   assert(control.skill&&control.mission===1&&control.attacks.length===1&&done);
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sakura-skill2-interruption");assert.equal(hits.length,1);
   const h=hits[0],at=rows.find(r=>r.tick===h.tick),pre=rows.findLast(r=>r.tick<h.tick),cast=rows.filter(r=>r.p2.active==="sakura-skill2");
   assert.deepEqual([h.frame,h.interruptedFrame,h.hpBefore,h.hpAfter,h.hitType,h.wall,h.recoil],[131,313,420,380,1,false,null]);
   assert.deepEqual(h.hitVO,{id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
   assert.deepEqual(h.hurtVelocity,{x:3,y:0});assert.equal(at.freeze,3);assert.equal(at.p2.frame,932);
   assert(Math.abs(at.p1.qi-pre.p1.qi-6.8)<1e-8&&Math.abs(at.p2.qi-pre.p2.qi-3.2)<1e-8);assert.equal(at.score-pre.score,32);
   assert(cast.some(r=>r.p2.frame===310&&Math.abs(r.p2.qi-control.skill.p2.qi-10)<1e-8));
   assert(!cast.some(r=>r.p2.frame>=315));assert(![...contacts.values()].some(r=>r.sourceAction==="sakura-skill2"));
   assert(evidence.sakuraSkill2Paint.length>0&&evidence.fx.some(r=>r.symbol===519&&r.tick===h.tick));
   assert.deepEqual(evidence.audio.filter(r=>r.tick>=h.tick-1&&r.event==="start").map(r=>[r.samples,r.rate]),[[8064,44100],[7423,22050]]);
   assert(rows.some(r=>r.tick>h.tick&&r.p2.frame===1&&!r.p2.hittable));
   assert(done.p1.hp===470&&done.p2.hp===380&&done.p1.hittable&&done.p2.hittable&&done.p1.frame===1&&done.p2.frame===1);
  }
  else if(fatalSkill2Trial){
   assert(control.skill&&control.skill.p1.hp===60&&control.mission===1);
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sakura-skill2");
   assert.deepEqual(hits.map(h=>[h.frame,h.hpAfter,h.hitType]),[[315,30,2],[323,0,2],[329,0,3]]);
   assert.equal(hits[2].hpLocked,true);assert.deepEqual(hits[2].hurtVelocity,{x:-4,y:-8});
   assert.equal(hits.filter(h=>h.hpBefore>0&&h.hpAfter===0).length,1);
   assert(rows.some(r=>r.p1.hp===0&&r.freeze===24&&r.settle?.ko?.lockedFinal));
   const finish=rows.find(r=>r.tick===hits[2].tick),before=rows.findLast(r=>r.tick<hits[2].tick);
   assert.equal(finish.settle.ko.impactTick,hits[1].tick);assert.equal(finish.settle.p2Wins,1);
   assert(Math.abs(finish.p1.qi-before.p1.qi-4.8)<1e-6&&Math.abs(finish.p2.qi-before.p2.qi-10.2)<1e-6);
   assert(evidence.fx.some(f=>f.symbol===651&&f.tick===hits[2].tick));
   assert(evidence.sakuraSkill2Paint.some(f=>f.tick===hits[2].tick&&f.source[1]===981));
   assert.deepEqual(evidence.audio.filter(a=>a.event==="start"&&a.tick===hits[2].tick).map(a=>[a.samples,a.rate]),[[18432,44100],[8261,22050],[8064,11025]]);
   assert.equal(evidence.audio.filter(a=>a.event==="start"&&a.tick>=hits[1].tick&&a.samples===57152).length,1);
   assert.equal(evidence.audio.filter(a=>a.event==="start"&&a.tick>=hits[1].tick&&a.samples===70905).length,1);
   assert(rows.some(r=>r.tick>hits[2].tick&&r.p1.frame===805&&r.p1.hp===0));
   assert(rows.some(r=>r.tick>hits[2].tick&&r.p1.frame===814&&r.p1.hp===0));
   assert(done&&done.round===2&&done.p1.hp===500&&done.p2.hp===500);
  }else if(guardZhao2Trial){
   assert(control.dash&&control.guard&&control.skill&&control.mission===1);
   const cast=rows.filter(r=>r.p2.active==="sakura-zhao2");assert(cast.length&&cast[0].p2.frame===411);
   assert(cast[0].decision.action==="zhao2"&&control.skill.p2.pose==="guard");
   assert(cast.some(r=>r.p2.frame===412&&r.p2.qi===control.skill.p2.qi+10));
   assert(evidence.zhaoPaint.some(r=>r.tick>=cast[0].tick));
   const hits=[...contacts.values()],h=hits[0];assert.equal(hits.length,1);
   assert.deepEqual([h.sourceAction,h.frame,h.interruptedFrame,h.hpBefore,h.hpAfter,h.hitVO.power,h.wall,h.recoil],["sakura-zhao2-interruption",131,415,500,460,40,false,null]);
   assert.deepEqual(h.hitVO,{id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
   assert.deepEqual(h.hurtVelocity,{x:-3,y:0});
   const at=rows.find(r=>r.tick===h.tick);assert(at&&at.freeze===3&&at.p2.frame===932&&at.p2.actionState===21&&at.p2.hitGap===4);
   assert(!cast.some(r=>r.p2.frame>=416||r.p2.steel));
   assert(rows.some(r=>r.p2.frame===939&&r.p2.actionState===21));
   assert(rows.some(r=>r.p2.frame===1&&r.p2.justHurtResume&&r.p2.hittable===false&&r.p2.bodyFrame===null));
   assert(evidence.fx.some(r=>r.symbol===519&&r.tick>=h.tick-1));
   assert(done&&done.p1.frame===1&&done.p2.frame===1);
   assert.deepEqual([done.p1.hp,done.p2.hp,done.score],[500,460,32]);assert(Math.abs(done.p1.qi-6.8)<1e-8&&Math.abs(done.p2.qi-13.2)<1e-8);
   assert(!evidence.audio.some(x=>x.event==="start"&&x.tick>=cast[0].tick&&[38016,8261,8116].includes(x.samples)));
  }else if(airMoveTrial){
   assert(control.skill&&control.mission===1&&!control.landing);
   assert.equal(control.skill.p1.facing,-1);assert.equal(control.skill.p2.facing,-1);
   assert.deepEqual([...contacts.values()],[]);
   const air=rows.filter(r=>r.p2.frame===63&&r.p2.active==="sakura-skill2"&&r.p2.inAir);
   const cast=rows.filter(r=>r.p2.active==="sakura-skill2"&&r.p2.frame>=309&&r.p2.frame<347);
   assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:38},(_,i)=>309+i));
   const pairs=air.flatMap((r,i)=>{const n=air[i+1];return n&&n.tick===r.tick+1&&r.decision?.action==="air-move"&&r.decision.left===true&&r.decision.right===false?[{r,n}]:[];});
   assert(pairs.length>=2,"Original repeated lawful air movement");
   for(const {r,n} of pairs){assert.equal(n.p2.facing,-1);assert(Math.abs(n.p2.x-r.p2.x+3)<1e-8);assert.equal(n.p2.vecX,0);assert(n.p2.y>r.p2.y);}
   assert.equal(done.p2.y,570);assert.equal(done.p2.frame,1);assert.equal(done.p2.grounded,true);
   assert.deepEqual([done.p1.hp,done.p2.hp,done.p2.qi,done.score],[500,500,10,0]);
   assert(evidence.sakuraSkill2Paint.length>0&&evidence.sakuraFallPaint.some(v=>v.source.join(",")==="1,638,45,73"&&air.some(r=>v.tick===r.tick)));
   const actualAudio=evidence.audio.filter(v=>v.event==="start"&&v.running&&!v.loop&&v.tick>=cast[0].tick);
   for(const [samples,rate,channels,count] of [[8064,44100,1,2],[18432,44100,2,1],[8261,22050,1,1]])assert.equal(actualAudio.filter(v=>v.samples===samples&&v.rate===rate&&v.channels===channels).length,count);
  }
  else if(interruption){
   assert(control.skill&&control.mission===1);assert.equal(control.skill.p2.facing,-1);
   const hits=[...contacts.values()];assert.equal(hits.length,1);const h=hits[0],at=rows.find(r=>r.tick===h.tick),pre=rows.findLast(r=>r.tick<h.tick);
   assert.equal(h.sourceAction,"sakura-zhao1-interruption");assert([131,132].includes(h.frame)&&h.interruptedFrame>=360&&h.interruptedFrame<367);
   assert(h.wall&&Math.abs(h.recoil+4.2)<1e-8&&Math.abs(h.recoilDamping-.9)<1e-8);assert.deepEqual(h.hitVO,{id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
   assert.deepEqual(h.hurtVelocity,{x:3,y:0});assert.deepEqual([h.hpBefore,h.hpAfter,at.freeze,at.p2.frame,at.p2.actionState,at.p2.hitGap],[500,460,3,932,21,4]);
   assert(pre.p2.active==="sakura-zhao1"&&pre.p2.isTouchSide);assert(rows.every(r=>!r.shots?.length));assert(rows.some(r=>r.p2.active==="sakura-zhao1"&&r.shadows?.length));assert(!rows.at(-1).shadows?.length);
   assert(rows.some(r=>r.p2.frame===939&&r.p2.actionState===21)&&rows.some(r=>r.p2.justHurtResume&&r.p2.hittable===false));
   assert.deepEqual([done.p1.hp,done.p2.hp,done.score],[500,460,32]);assert(Math.abs(done.p1.qi-6.8)<1e-8&&Math.abs(done.p2.qi-8.2)<1e-8);
   assert(evidence.zhao1Paint.some(v=>v.tick<h.tick)&&evidence.fx.some(v=>v.symbol===519));
   assert.equal(evidence.audio.filter(v=>v.event==="start"&&v.running&&!v.loop&&v.phase==="candidate-active"&&v.samples===11291&&v.rate===22050&&v.channels===1).length,0);
   assert.equal(evidence.audio.filter(v=>v.event==="start"&&v.running&&!v.loop&&v.phase==="candidate-active"&&v.samples===7423&&v.rate===22050&&v.channels===1).length,1);
  }else if(zhao2Wall){
   assert.equal(control.mission,1);assert(control.skill&&!control.landing&&control.skill.p1.isTouchSide&&control.skill.p1.bodyFrame===1);
   const hits=[...contacts.values()].filter(h=>h.attacker==="p2");
   assert.equal(hits.length,1);const hit=hits[0],at=rows.find(r=>r.tick===hit.tick),prior=rows.findLast(r=>r.tick<hit.tick);
   assert.deepEqual([hit.sourceAction,hit.window,hit.frame,hit.hpBefore,hit.hpAfter,hit.hitType],["sakura-zhao2",425,425,500,440,3]);
   assert(hit.wall&&Math.abs(hit.recoil-9.8)<1e-8&&Math.abs(hit.recoilDamping-.9)<1e-8);
   assert.deepEqual(hit.hitVO,{id:"zh2",power:60,hitType:3,hitx:7,hity:-8,hurtTime:700,hurtType:0,isBreakDef:false});
   assert.deepEqual(hit.hurtVelocity,{x:-7,y:-14});
   assert(prior.p1.grounded&&prior.p1.isTouchSide&&prior.p1.hittable&&prior.p1.pose==="idle"&&prior.p1.bodyFrame===1);
   assert.deepEqual([at.freeze,at.p1.hp,at.p1.frame,at.p1.actionState,at.p1.hurtAge,at.p1.hurtHold,at.p1.hitGap,at.p1.vecX,at.p1.vecY],[24,440,777,21,0,24,4,-7,-14]);
   assert(at.p2.steel&&Math.abs(at.p2.vec2X-9.8)<1e-8);
   const frozen=rows.filter(r=>r.tick>=hit.tick&&r.tick<hit.tick+24);
   assert(frozen.length>=20&&frozen.every(r=>r.p1.frame===777&&r.p1.hp===440&&r.p1.hitGap===4&&r.p2.frame===425&&r.p2.steel&&Math.abs(r.p2.vec2X-9.8)<1e-8));
   const thaw=rows.find(r=>r.tick===hit.tick+24);assert(thaw&&thaw.freeze===0&&Math.abs(thaw.p2.vec2X-8.9)<1e-8);
   assert(rows.some(r=>r.tick>thaw.tick&&r.p2.vec2X===0)&&rows.some(r=>r.tick>thaw.tick&&r.p1.frame===781&&r.p1.hittable));
   const cast=rows.filter(r=>r.p2.active==="sakura-zhao2");assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:25},(_,i)=>411+i));
   assert(cast.filter(r=>r.p2.frame>=428).every(r=>!r.p2.steel));
   assert.deepEqual([done.p1.hp,done.p2.hp,done.p1.y,done.p2.y,done.score],[440,420,570,570,64]);
   assert(Math.abs(done.p1.qi-18.4)<1e-8&&Math.abs(done.p2.qi-26.6)<1e-8);
   assert(evidence.zhaoPaint.length>0&&evidence.fx.some(x=>x.symbol===651&&x.tick===hit.tick));
   const sounds=evidence.audio.filter(x=>x.event==="start"&&x.running&&!x.loop&&x.tick>=cast[0].tick);
   for(const [samples,rate,channels] of [[38016,44100,2],[8261,22050,2],[8116,11025,2],[8064,11025,1]])assert.equal(sounds.filter(x=>x.samples===samples&&x.rate===rate&&x.channels===channels).length,1);
  }
  else if(skill2SecondWall){
   assert.equal(control.mission,1);assert(control.skill&&!control.landing);
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sakura-skill2");
   assert.deepEqual(hits.slice(0,2).map(h=>[h.window,h.frame,h.hpAfter,h.hitType]),[[315,315,470,2],[323,323,440,2]]);
   const hit=hits[1],at=rows.find(r=>r.tick===hit.tick),prior=rows.findLast(r=>r.tick<hit.tick);
   assert(hit.wall&&Math.abs(hit.recoil-8.4)<1e-8&&Math.abs(hit.recoilDamping-.9)<1e-8);
   assert.deepEqual(hit.hitVO,{id:"kj21",power:30,hitType:2,hitx:6,hity:-1,hurtTime:400,hurtType:0,isBreakDef:false});
   assert.deepEqual(hit.hurtVelocity,{x:-6,y:-4});
   assert(prior.p1.inAir&&prior.p1.isTouchSide&&prior.p1.hittable&&prior.p1.hitGap===0&&prior.p1.active==="suigetsu-hurt");
   assert.deepEqual([at.freeze,at.p1.hp,at.p1.actionState,at.p1.frame,at.p1.hurtAge,at.p1.hurtHold,at.p1.hitGap,at.p1.vecY],[3,440,21,777,0,15,4,-4]);
   assert(Math.abs(at.p2.vec2X-8.4)<1e-8);
   const frozen=rows.filter(r=>r.tick>=hit.tick&&r.tick<hit.tick+3);
   assert(frozen.length===3&&frozen.every(r=>r.p1.hp===440&&r.p1.hitGap===4&&r.p1.frame===777&&r.p2.frame===323&&Math.abs(r.p2.vec2X-8.4)<1e-8));
   assert(rows.some(r=>r.tick>hit.tick&&r.freeze===0&&Math.abs(r.p2.vec2X-7.5)<1e-8));
   assert.equal(hits.filter(h=>h.window===323).length,1);assert(hits.length===2||hits.length===3&&hits[2].window===329&&hits[2].hpAfter===380);
   assert.deepEqual([done.p1.hp,done.p2.hp,done.p1.y,done.p2.y,done.score],[hits.at(-1).hpAfter,420,570,570,64]);
   assert(evidence.sakuraSkill2Paint.length>0&&evidence.audio.filter(x=>x.event==="start"&&x.samples===16128&&x.rate===22050&&x.channels===1&&x.tick>=hits[0].tick).length>=2);
  }
  else if(skill2Wall){
   assert.equal(control.mission,1);assert(control.skill&&!control.landing);
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sakura-skill2");
   assert.deepEqual(hits.map(h=>[h.window,h.frame,h.hpAfter,h.hitType]),[[315,315,470,2],[323,323,440,2],[329,329,380,3]]);
   const hit=hits[2],at=rows.find(r=>r.tick===hit.tick),prior=rows.findLast(r=>r.tick<hit.tick);
   assert(hit.wall&&Math.abs(hit.recoil-5.6)<1e-8&&Math.abs(hit.recoilDamping-.9)<1e-8);
   assert.deepEqual(hit.hitVO,{id:"kj2",power:60,hitType:3,hitx:4,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false});
   assert.deepEqual(hit.hurtVelocity,{x:-4,y:-8});
   assert(prior.p1.inAir&&prior.p1.isTouchSide&&prior.p1.hittable&&prior.p1.hitGap===0&&prior.p1.active==="suigetsu-hurt");
   assert.equal(prior.p1.hurtHold,15);
   assert.deepEqual([at.freeze,at.p1.hp,at.p1.actionState,at.p1.frame,at.p1.hurtAge,at.p1.hurtHold,at.p1.hitGap,at.p1.vecY],[24,380,21,777,0,18,4,-8]);
   assert(Math.abs(at.p2.vec2X-5.6)<1e-8);
   const frozen=rows.filter(r=>r.tick>=hit.tick&&r.tick<hit.tick+24);
   assert(frozen.length>=20&&frozen.every(r=>r.p1.frame===at.p1.frame&&r.p1.hp===380&&r.p1.hitGap===4&&r.p2.frame===329&&Math.abs(r.p2.vec2X-5.6)<1e-8));
   const thaw=rows.find(r=>r.tick===hit.tick+24);assert(thaw&&thaw.freeze===0&&Math.abs(thaw.p2.vec2X-4.7)<1e-8);
   assert(rows.some(r=>r.tick>thaw.tick&&r.p2.vec2X===0)&&rows.some(r=>r.tick>thaw.tick&&r.p1.frame===781&&r.p1.hittable));
   assert.deepEqual([done.p1.hp,done.p2.hp,done.p1.y,done.p2.y,done.score],[380,420,570,570,64]);
   assert(Math.abs(done.p1.qi-23.2)<1e-8&&Math.abs(done.p2.qi-36.8)<1e-8);
   const cast=rows.filter(r=>r.p2.active==="sakura-skill2"&&r.p2.frame>=309&&r.p2.frame<347);
   assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:38},(_,i)=>309+i));
   assert(evidence.sakuraSkill2Paint.length>0&&evidence.fx.some(x=>x.symbol===651&&x.tick===hit.tick));
   const sounds=evidence.audio.filter(x=>x.event==="start"&&x.running&&!x.loop&&x.tick>=cast[0].tick);
   for(const [samples,rate,channels,count] of [[8064,44100,1,2],[16128,22050,1,2],[18432,44100,2,1],[8261,22050,1,1],[8064,11025,1,1]])assert.equal(sounds.filter(x=>x.samples===samples&&x.rate===rate&&x.channels===channels).length,count);
  }else if(zhao1){
   assert(control.skill&&!control.landing);const hits=[...contacts.values()].filter(h=>h.sourceAction==="sakura-zhao1"),cast=rows.filter(r=>r.p2.active==="sakura-zhao1");
   assert.deepEqual(hits.map(h=>[h.bulletSymbol,h.remaining]),[[249,0],[259,2],[259,1],[259,0]]);assert(hits.every(h=>h.attacker==="p2"&&h.target==="p1"&&h.hitType===1&&h.hpBefore-h.hpAfter===30));
   for(const h of hits){
    const at=tick=>rows.find(r=>r.tick===tick);
    const start=at(h.tick);assert(start);
    for(let i=0;i<=3;i++){
     const r=at(h.tick+i);assert(r);
     assert.deepEqual([r.freeze,r.p1.hitGap,r.p1.hp,r.p2.frame],[3-i,4,h.hpAfter,start.p2.frame]);
    }
    assert.deepEqual([at(h.tick+4)?.p1.hitGap,at(h.tick+4)?.freeze],[3,0]);
   }
   assert(Math.abs(done.p1.qi-control.skill.p1.qi-2.4*hits.length)<1e-8);
   assert.deepEqual(evidence.audio.filter(x=>x.event==="start"&&x.samples===7423&&x.rate===22050&&x.channels===1&&x.running&&x.tick>=cast[0].tick).map(x=>x.tick),hits.map(h=>h.tick));
   assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:38},(_,i)=>358+i));
   assert.equal(done.p1.hp,500-30*hits.length);assert.equal(done.p2.hp,420);assert.equal(done.score,64);
   assert(Math.abs(done.p2.qi-control.skill.p2.qi-5-3*hits.length)<1e-8);
   assert(evidence.zhao1Paint.length>0);assert.equal(evidence.audio.filter(x=>x.event==="start"&&x.samples===11291&&x.rate===22050&&x.channels===1&&x.running).length,2);
  }else if(recover){
   assert(control.skill&&control.mission===1);assert.deepEqual([control.skill.p2.pose,control.skill.p2.frame,control.skill.p2.age],["hurt",939,12]);
   const hits=[...contacts.values()].filter(h=>h.sourceAction==="sakura-zhao2"),cast=rows.filter(r=>r.p2.active==="sakura-zhao2"),first=cast[0];
   assert.equal(hits.length,1);assert.deepEqual([hits[0].frame,hits[0].hitType,hits[0].hpAfter],[425,3,440]);
   const cold=rows.find(r=>r.tick===first.tick-1);assert(cold);
   assert.deepEqual([cold.p2.frame,cold.p2.pose,cold.p2.hittable,cold.p2.justHurtResume,cold.p2.bodyFrame,cold.p2.retainedGrant],[1,"idle",false,true,null,"idle"]);
   assert.deepEqual([first.p2.frame,first.p2.hittable,first.p2.bodyFrame,first.decision.action],[411,true,null,"zhao2"]);
   const warm=cast.find(r=>r.p2.frame===412);assert.equal(warm.p2.bodyFrame,412);
   assert.equal(done.p2.hp,460);assert.equal(done.p1.hp,440);assert.equal(done.score,32);
   assert(evidence.zhaoPaint.length&&evidence.fx.some(r=>r.symbol===651));
  }else if(zhao2){
   assert.equal(control.mission,1);assert(control.skill&&!control.landing);
   const hits=[...contacts.values()].filter(h=>h.attacker==="p2");
   assert.equal(hits.length,1);
   assert.deepEqual([hits[0].sourceAction,hits[0].frame,hits[0].hitType,hits[0].hpAfter],["sakura-zhao2",425,3,440]);
   assert.deepEqual([done.p1.hp,done.p2.hp,done.p1.y,done.p2.y],[440,420,570,570]);
   const cast=rows.filter(r=>r.p2.active==="sakura-zhao2"),at=f=>cast.find(r=>r.p2.frame===f);
   assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:25},(_,i)=>411+i));
   assert.equal(at(411).decision.action,"zhao2");
   for(const r of cast){
    assert.equal(r.p2.steel,r.p2.frame>=416&&r.p2.frame<428);
    assert(evidence.zhaoPaint.some(p=>p.tick===r.tick));
    if(r.decision.sourceFrame)assert.equal(r.decision.drawKeys.includes("zhao3"),r.p2.frame>=429);
   }
   assert.equal(at(412).p2.qi,control.skill.p2.qi+10);
   assert.equal(at(421).p2.vecX,-12);assert(at(425).p2.x<at(421).p2.x);
   assert.deepEqual([at(425).freeze,at(425).p1.frame,at(425).p1.vecY,at(425).p1.hurtHold],[24,777,-14,24]);
   assert.equal(done.p2.qi,26.6);assert(Math.abs(done.p1.qi-18.4)<1e-8);
   assert(evidence.fx.some(x=>x.symbol===651&&x.tick===hits[0].tick));
   // Audio starts inside the world callback, before its new tick is published.
   const cues=evidence.audio.filter(x=>x.event==="start"&&x.tick>=at(411).tick&&[38016,8261,8116,8064].includes(x.samples));
   assert(cues.every(x=>x.running&&!x.loop));
   assert.deepEqual(cues.map(x=>[x.tick+1,x.samples,x.rate,x.channels]),[
    [at(416).tick,38016,44100,2],[at(421).tick,8261,22050,2],
    [at(423).tick,8116,11025,2],[at(425).tick,8064,11025,1]]);
   assert.deepEqual([...new Set(evidence.keys.map(k=>k.code))].sort(),["KeyA","KeyD","KeyJ"]);
  }else{
   assert.equal(control.mission,1);assert(control.skill&&control.landing);assert.equal(control.landing.p2.frame,71);
   const h=[...contacts.values()],s=h.filter(x=>x.sourceAction==="sakura-skill2"),land=h.find(x=>x.attacker==="p2"&&x.target==="p1"&&[162,163].includes(x.frame));assert.deepEqual(s.map(x=>x.hpAfter),[470,440,380]);
   assert.equal(land.hpAfter,350);assert.equal(land.hitType,2);assert.equal(land.wall,true);assert(Math.abs(land.recoil-4.2)<1e-8);
   const entry=rows.find(r=>r.p2.pose==="j1"&&r.p2.frame===158&&r.tick>control.landing.tick),warmed=rows.find(r=>entry&&r.tick>entry.tick&&r.p2.pose==="j1"&&r.p2.frame===159);
   assert(entry&&warmed&&!entry.reason&&!warmed.reason,"one-shot landing grant must survive the next 60Hz world without replay");
   const contact=rows.find(r=>r.tick===land.tick),before=rows.findLast(r=>r.tick<land.tick&&r.p2.frame>=158&&r.p2.frame<=163);assert(contact&&before);assert.equal(contact.freeze,3);assert.equal(contact.p1.hp,350);assert(Math.abs(contact.p1.qi-25.6)<1e-8);assert(Math.abs(contact.p2.qi-41.9)<1e-8);assert.equal(contact.score,64);
   assert.equal(h.filter(x=>x.attacker==="p2"&&[162,163].includes(x.frame)).length,1);assert(evidence.sakuraJ1Paint.some(x=>x.tick>=control.landing.tick));assert(evidence.fx.some(x=>x.symbol===662&&x.tick>=land.tick));
   assert(evidence.audio.some(x=>x.event==="start"&&x.tick>=control.landing.tick&&x.samples===8064&&x.rate===44100&&x.channels===1&&x.running));
   assert(evidence.audio.some(x=>x.event==="start"&&x.tick>=land.tick-1&&x.samples===16128&&x.rate===22050&&x.channels===1&&x.running));
   assert.deepEqual([done.p1.hp,done.p2.hp,done.p1.y,done.p2.y],[350,420,570,570]);
  }
 }
}finally{await browser.close();}
