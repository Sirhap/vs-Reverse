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
const skill2AirJTrial=process.env.BVN_SAKURA_REPLAY==="skill2-air-j",skill2InterruptTrial=process.env.BVN_SAKURA_REPLAY==="skill2-interruption",fatalSkill2Trial=process.env.BVN_SAKURA_REPLAY==="skill2-f323-fatal",guardZhao2Trial=process.env.BVN_SAKURA_REPLAY==="guard-zhao2",airMoveTrial=process.env.BVN_SAKURA_REPLAY==="skill2-air-move",interruption=process.env.BVN_SAKURA_REPLAY==="zhao1-interruption",zhao2Wall=process.env.BVN_SAKURA_REPLAY==="zhao2-wall",skill2SecondWall=process.env.BVN_SAKURA_REPLAY==="skill2-second-wall",skill2Wall=skill2AirJTrial||skill2SecondWall||process.env.BVN_SAKURA_REPLAY==="skill2-wall",recover=process.env.BVN_SAKURA_REPLAY==="hurt-zhao2",zhao2=guardZhao2Trial||zhao2Wall||recover||process.env.BVN_SAKURA_REPLAY==="zhao2",zhao1=interruption||process.env.BVN_SAKURA_REPLAY==="zhao1";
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
 const skillLine=lines.findIndex(l=>l.includes('for(const k of available)if(sample(k,'))+1,attackLine=lines.findIndex(l=>l.includes('sample("attack"'))+1,moveLine=lines.findIndex(l=>l.includes('const pursue=moveFrame<60||sample("move"'))+1,dashLine=lines.findIndex(l=>l.includes('const dash=sample("dash"'))+1,defenseLine=lines.findIndex(l=>l.includes('sample("heldDefense"'))+1;assert(skillLine>0&&attackLine>0&&moveLine>0&&dashLine>0&&defenseLine>0);
 if(sasuke)await installSasukeGuardReplay(p,lines);
 else await p.addInitScript(({skillLine,attackLine,moveLine,dashLine,defenseLine,skill2AirJTrial,skill2InterruptTrial,fatalSkill2Trial,guardZhao2Trial,range,attackRange,body,zhao2,zhao1,recover,skill2Wall,skill2SecondWall,zhao2Wall,interruption,airMoveTrial})=>{
  Error.stackTraceLimit=50;const native=Math.random,c={mission:0,move:0,blocked:0,skill:null,landing:null,dash:null,guard:null,air:null,attacks:[],follows:[],arm:false};let tick=-1,k=0;
  const rect=(r,a)=>({left:a.x+(a.facing===1?r.x:-r.x-r.width),right:a.x+(a.facing===1?r.x+r.width:-r.x),top:a.y+r.y,bottom:a.y+r.y+r.height});
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  addEventListener("keydown",ev=>{if(skill2InterruptTrial&&ev.code==="KeyJ"&&c.attacks.length){c.arm=true;c.armTick=window.bvnStockCandidateIntro?.ground?.tick;}},true);
  Math.random=()=>{const stack=Error().stack??"";
   if(stack.includes("initSingle")&&!c.mission){c.mission++;return .5;}
   const a=window.bvnStockArcadeEvidence,g=window.bvnStockCandidateIntro?.ground;
   if(a?.phase!=="candidate-active"||a.mission?.index!==0||a.mission?.p2.fighter!=="sakura"||!stack.includes("sampleArcadeCandidateNeutral"))return native();
   if(!c.dash&&g?.tick>=5&&g.tick<=7&&g.p2.x-g.p1.x>200&&g.p2.facing===-g.p1.facing&&stack.includes("stock-arcade-candidate-ai.mjs:"+dashLine+":")){
    c.dash={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
   }
   if(guardZhao2Trial&&g&&stack.includes("stock-arcade-candidate-ai.mjs:"+defenseLine+":")){
    if(!c.guard&&g.tick===45&&g.p1.pose==="attack"&&g.p1.frame>=137&&g.p2.pose==="idle"&&g.p1.x>g.p2.x){
     c.guard={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
    }
    if(c.guard&&!c.skill&&g.p2.pose==="guard")return .001;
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
    if(!c.skill&&g.p1.x>=989&&g.p1.isTouchSide&&g.p1.pose==="walk"&&g.p1.facing===1&&g.p2.pose==="walk"&&g.p2.facing===1&&g.p1.x-g.p2.x>=25&&g.p1.x-g.p2.x<=45&&g.p1.hittable&&g.p2.hittable&&k===1&&overlaps(rect(range,g.p2),rect(body,g.p1))){c.skill={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;}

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
 },{skillLine,attackLine,moveLine,dashLine,defenseLine,skill2AirJTrial,skill2InterruptTrial,fatalSkill2Trial,guardZhao2Trial,zhao2,zhao1,recover,skill2Wall,skill2SecondWall,zhao2Wall,interruption,airMoveTrial,range:readArcadeCandidateNeutralGrant("sakura",zhao1?"zhao1":zhao2?"zhao2":"skill2").body,attackRange:readArcadeCandidateNeutralGrant("sakura","attack").body,body:readStockFirstJFrame("ichigo",1).body});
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
   if(airMoveTrial&&g.p2.frame===1&&g.p2.pose==="idle"&&g.p2.grounded&&g.p2.y===570&&rows.some(r=>r.p2.frame===63&&r.decision?.action==="air-move")&&rows.some(r=>r.p2.frame===68)&&!g.freeze){done=g;return;}
   const land=[...contacts.values()].find(h=>true?h.sourceAction==="sakura-skill2":skill2AirJTrial?h.sourceAction==="sakura-air-j":skill2InterruptTrial?h.sourceAction==="sakura-skill2-interruption":interruption?h.sourceAction==="sakura-zhao1-interruption":h.attacker==="p2"&&h.target==="p1"&&(skill2Wall?h.sourceAction==="sakura-skill2"&&h.window===(skill2SecondWall?323:329):zhao1?h.sourceAction==="sakura-zhao1":zhao2?h.sourceAction==="sakura-zhao2":[162,163].includes(h.frame)));
   if(!fatalSkill2Trial&&land&&(!zhao1||g.sakuraShots?.length===0)&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable&&g.p1.frame===1&&g.p2.frame===1&&!g.freeze)done=g;
  };
  async function update(ms){if(ms){await p.clock.runFor(ms);elapsed+=ms;}current=await read();check();observe(current.c?.ground);return current;}
  async function hold(key){if(held===key)return;if(held)await p.keyboard.up(held);held=key;if(key)await p.keyboard.down(key);inputs.push({elapsed,tick:latest?.tick,key});}
  const neutral=a=>a.hp>0&&!a.inAir&&[0,undefined].includes(a.actionState)&&["walk","idle"].includes(a.pose);
  const pulseJ=async()=>{await hold("KeyJ");await update(34);await hold(null);if(!boundary(current))await update(34);};
  try{
   await update(guardZhao2Trial?0:16);
   for(let i=0;i<2400&&!done&&!boundary(current)&&!latest?.reason&&!sourceStop;i++){
    const g=latest;if(!g||g.phase!=="battle"||g.freeze){await hold(null);await update(16);continue;}
    if(g.p2.active==="sakura-skill2"&&g.p2.frame>=315||rows.some(r=>r.p2.active==="sakura-skill2"&&r.p2.frame>=315)){await hold(null);await update(16);continue;}
    await hold("KeyD");await update(16);
   }
  }finally{await hold(null);}
  await update(0);assert.deepEqual(await prefs(),applied);assert.deepEqual(external,[]);check();
  const evidence=await p.evaluate(()=>window.__firstNaturalMedia),control=await p.evaluate(()=>window.__sakuraLandingControl);
  assert.deepEqual(evidence.p2Inputs,[]);assert(evidence.keys.every(k=>["KeyA","KeyD","KeyJ"].includes(k.code)));
  const status=boundary(current)||latest?.reason||sourceStop?"BOUNDARY":done?"PASS":"INCONCLUSIVE";
  const report={status,scope:true?"controlled original Sakura W+J warm right-wall same-direction physical D chase, no state injection, not natural RNG":skill2AirJTrial?"controlled original Sakura W+J real left-wall F329 then F63 authorized air J lottery, physical A/D/J; no state injection":skill2InterruptTrial?"controlled true ordinary Sakura W+J prehit and Ichigo physical J1, no state injection":fatalSkill2Trial?"controlled genuine Sakura J chain damage to HP60 then original W+J F315 to F323, no state injection":guardZhao2Trial?"controlled original Sakura defense to zhao2, real source dash/guard and physical D/J/A/J by world tick; no state injection":airMoveTrial?"controlled original Sakura W+J whiff → F63 horizontal air steering and real landing, legal native footwork; no state injection or natural RNG claim":interruption?"controlled actual Sakura prethrow U interruption by physical J, true right wall; no combat state injection or natural RNG claim":zhao2Wall?"controlled actual Sakura zhao2 against warm ground F1 true left wall, no combat state injection or natural RNG claim":skill2SecondWall?"controlled actual Sakura W+J F323 warmed airborne near left wall; no combat state injection or natural RNG claim":skill2Wall?"controlled actual Sakura W+J F329 warmed airborne near left wall; no combat state injection or natural RNG claim":recover?"controlled original retained-idle Sakura hurt→招2; no combat state injection, not natural RNG":zhao1?"controlled new legal Sakura zhao1 replay, no combat state injection; not prior Cloud RNG":zhao2?"controlled Sakura zhao2, no combat state injection":"one legal controlled native Sakura roster and two selected original AI rolls; not natural RNG",settings,mission,control,done:done?{tick:done.tick,p1:done.p1,p2:done.p2,score:done.score}:null,phase:current.a?.phase,sourceStop,reason:latest?.reason,notice:current.notice,contacts:[...contacts.values()],rows,inputs,media:evidence,errors,external};await save(report);
  assert(control.skill&&control.mission===1);
  assert(control.skill.p1.pose==="walk"&&control.skill.p2.pose==="walk"&&control.skill.p1.facing===1&&control.skill.p2.facing===1&&control.skill.p1.isTouchSide);
  if(status!=="PASS")process.exitCode=2;
  else {
    const hits=[...contacts.values()].filter(h=>h.sourceAction==="sakura-skill2"),first=hits[0];
    assert(first?.frame===315&&first.hitVO.id==="kj21"&&first.hitVO.power===30&&first.hpBefore===500&&first.hpAfter===470&&first.wall);
    assert.deepEqual(first.hurtVelocity,{x:6,y:-7});assert(Math.abs(first.recoil+8.4)<1e-8&&Math.abs(first.recoilDamping-.9)<1e-8);
    assert(rows.find(r=>r.tick===first.tick)?.freeze===3);
    assert(evidence.sakuraSkill2Paint.length>0&&evidence.fx.some(x=>x.symbol===662));
    assert(done&&done.p1.frame===1&&done.p2.frame===1);
    assert.deepEqual(hits.map(h=>h.frame),[315,323,329]);
    assert.deepEqual(hits.map(h=>h.hitVO.power),[30,30,60]);
    assert.deepEqual([done.p1.hp,done.p2.hp],[380,500]);
  }
 }
}finally{await browser.close();}
