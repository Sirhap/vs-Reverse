// Original normal no-parameter Arcade entry, original legal roster and
// controlled legal source AI skill sampling; all actor/HP/clock are actual.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash);
const level=1,rival="uryuu";
const code=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n"),skillLine=code.findIndex(l=>l.includes("for(const k of available)if(sample(k,"))+1,dashLine=code.findIndex(l=>l.includes('sample("dash"'))+1;
assert(skillLine>0&&dashLine>0);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await c.addInitScript(({skillLine,dashLine})=>{
  const real=Math.random;
  const observed=window.uryuuSkill1Observed={roster:0,draws:[],castFrames:[],victimArt:[],shadowArt:0,bluePixels:0,audio:[],keys:[]};let skillIndex=0;
  Math.random=function(){
    const stack=Error().stack;
    if(stack.includes("initSingle")){observed.roster++;return .1;}
    if(stack.includes("sampleArcadeBleachFirstNeutral")){
     const g=window.bvnStockBleachFirstIntro?.ground,caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
     if(caller===dashLine)skillIndex=0;
     if(caller===skillLine){
       const n=skillIndex++;
       if(g&&!g.contacts.some(x=>x.id==="kj1")&&g.p2.pose==="idle"&&g.p1.actionState===0&&n===0&&Math.abs(g.p1.x-g.p2.x)<=70){observed.draws.push({tick:g.tick,key:"skill1",roll:.005});return .005;}
     }
     return .95;
    }
    return real();
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
    const g=window.bvnStockBleachFirstIntro?.ground;
    if(g?.p2.active==="uryuu-arcade-skill1"&&im.width===512&&im.height===868)observed.castFrames.push(g.p2.frame);
    if(this.canvas.id==="duel"&&g?.uryuuSkill1Media?.shadow?.paintOrder?.length&&im.width===512&&im.height===512&&a.length===2){observed.shadowArt++;if(!observed.bluePixels&&im instanceof HTMLCanvasElement){const px=im.getContext("2d").getImageData(0,0,512,512).data;for(let i=0;i<px.length;i+=4)if(px[i+3]&&px[i+2]===255&&px[i+1]>=150)observed.bluePixels++;}}
    if(g?.p1.active==="naruto-uryuu-skill1-fly"&&im.width===101&&[433,454].includes(im.height))observed.victimArt.push([g.p1.frame,im.height]);
    return draw.call(this,im,...a);
  };
  AudioBufferSourceNode.prototype.start=function(...a){
    if(this.buffer&&!this.loop)observed.audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
    return start.apply(this,a);
  };
  addEventListener("keydown",e=>{if(e.isTrusted)observed.keys.push(["down",e.code]);},true);
  addEventListener("keyup",e=>{if(e.isTrusted)observed.keys.push(["up",e.code]);},true);
 },{skillLine,dashLine});
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro,notice:document.querySelector("#asset-status").textContent}));
 async function wait(f,why){for(let i=0;i<1100;i++){const r=await read();if(errors.length)throw Error(errors.join(";"));if(f(r))return r;await p.clock.runFor(20);await sleep(4);}throw Error(why+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"menu");
 const enter=async()=>{await mid((await read()).t.rows.find(x=>x.key==="option"));await p.clock.runFor(220);await mid((await read()).t.rows.find(x=>x.key==="option"));await p.clock.runFor(1150);};
 await enter();await wait(r=>r.t.settings?.values.AI_level===1,"original option");
 await p.keyboard.press("s");await p.keyboard.press("s");if(level===6)await p.keyboard.press("a");await p.clock.runFor(32);
 assert.equal((await read()).t.settings.values.AI_level,level);
 for(let i=0;i<7;i++)await p.keyboard.press("s");await p.keyboard.press("j");await wait(r=>r.t.titleInput,"applied option");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"reopened menu");assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),String(level));
 await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(r=>r.t.section==="single"&&r.t.rows.some(t=>t.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await mid((await read()).t.rows.find(r=>r.key==="arcade"));await p.clock.runFor(230);if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"original fighter selection");
 await tap(750,125);await tap(750,125);await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Naruto selection");await tap(40,125);
 w=await wait(r=>r.a?.mission,"true opposite faction");assert.deepEqual([w.a.mission.p1.fighter,w.a.mission.p2.fighter,w.a.mission.map,w.a.mission.aiLevel],["naruto",rival,"jianchang",level]);
 w=await wait(r=>["bleach-first-active","bleach-first-combat-boundary","bleach-first-loaded","loading-failed"].includes(r.a.phase),"actual source intro+round");
 assert.equal(w.a.phase,"bleach-first-active",JSON.stringify(w.a));assert.equal(w.a.loaded.jobs,6);
 let held=null,press=false,cast=null,hit=null,completed=false,attackAfter=false,rows=[],frames=new Set(),hurtFrames=new Set(),shadowFrames=new Set(),targetSteps=[],slow=new Set(),lastTick=-1;
 for(let i=0;i<950;i++){
  w=await read();const g=w.g.ground;
  if(errors.length)throw Error(errors.join(";"));
  if(g.reason||w.a.phase!=="bleach-first-active")throw Error("skill1 boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,contacts:g.contacts,decisions:g.decisions.slice(-5)}));
  cast??=g.decisions.find(d=>d.action==="skill1"&&d.skill1Draw?.pass);
  if(g.p2.active==="uryuu-arcade-skill1")frames.add(g.p2.frame);
  for(const a of g.uryuuSkill1Media?.shadow?.paintOrder??[])shadowFrames.add(a.frame);slow.add(g.slowLeft);if(g.p2.uryuuDownJ?.event==="target-step")targetSteps.push([g.p2.x,g.p2.y,g.p2.facing,g.p1.x,g.p1.y]);
  hit??=g.contacts.find(h=>h.id==="kj1");
  if(hit){hurtFrames.add(g.p1.frame);if(g.tick!==lastTick||g.freeze)rows.push([g.tick,g.freeze,g.p1.frame,g.p1.hp,g.p2.qi,g.p2.uryuuArrows?.length??0]);lastTick=g.tick;}
  if(hit&&hurtFrames.has(1085)&&g.p1.pose==="idle"&&g.p1.active==="move"&&g.p2.active==="move"&&!g.p2.uryuuArrows?.length&&g.p1.canBeHit){completed=true;break;}
  const gap=Math.abs(g.p1.x-g.p2.x),toward=g.p1.x<g.p2.x?"d":"a";
  const moving=!cast&&gap>45?toward:null;
  if(held!==moving){if(held)await p.keyboard.up(held);if(moving)await p.keyboard.down(moving);held=moving;}
  await p.clock.runFor(17);
 }
 if(held)await p.keyboard.up(held);
 if(completed){
  await p.keyboard.down("j");for(let i=0;i<6;i++){await p.clock.runFor(17);const g=(await read()).g.ground;if(g.p1.active==="attack"){attackAfter=true;break;}}await p.keyboard.up("j");
 }
 w=await read();const g=w.g.ground,obs=await p.evaluate(()=>window.uryuuSkill1Observed);
 console.log(JSON.stringify({mission:w.a.mission,completed,attackAfter,cast,hit,frames:[...frames],hurtFrames:[...hurtFrames],shadowFrames:[...shadowFrames],targetSteps,slow:[...slow],rows,obs,final:{tick:g.tick,p1:g.p1,p2:g.p2,decisions:g.decisions}}));
 assert(cast&&cast.skill1Draw.roll===.005&&cast.skill1Draw.pass);
 assert(hit&&completed&&attackAfter);
 assert.deepEqual([hit.hitType,hit.hitVO.power,hit.hpBefore-hit.hpAfter,hit.hitVO.hity,hit.hurtVelocity.y],[5,130,130,-2,-8]);assert([265,266,267].includes(hit.sourceFrame)&&!hit.detachedSymbol);
 assert([252,254,256,264,265,285].every(f=>frames.has(f))&&[1033,1046,1051,1061,1070,1079,1085,1].every(f=>hurtFrames.has(f)));
 assert(obs.castFrames.includes(265)&&obs.shadowArt>0&&obs.bluePixels>0&&[1033,1046,1061,1070,1085].every(f=>obs.victimArt.some(a=>a[0]===f)),"original actual actor/shadow/victim art draw");
 assert(obs.audio.some(a=>a.join()==="16934,22050,1")&&obs.audio.some(a=>a.join()==="27078,22050,1"),"original F256/F264 PCM");
 assert(rows.some(r=>r[1]===24)&&rows.some(r=>r[4]===13)&&rows.every(r=>r[5]===0)&&slow.has(30)&&slow.has(0),"original contact freeze, attacker qi, no detached arrow and original slow clock");
 assert(targetSteps.some(([x,y,d,tx,ty])=>Math.abs(Math.abs(x-tx)-100)<1&&Math.abs(y-ty+40)<1&&d===Math.sign(tx-x)),"original F254 target relation");
 assert.equal(obs.roster,1);assert.deepEqual(errors,[]);
}finally{await b.close();}
