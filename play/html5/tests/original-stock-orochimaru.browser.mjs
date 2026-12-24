import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-orochimaru.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const m=await import("./original-stock-orochimaru.mjs"),j=await import("./stock-orochimaru-first-j.mjs"),{readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const [motion,attack,encounter]=await Promise.all([m.loadOriginalOrochimaruMotion(),m.loadOriginalOrochimaruFirstJ(),m.loadOriginalOrochimaruEncounter()]);
  if(!m.isOriginalOrochimaruMotion(motion)||!m.isOriginalOrochimaruFirstJ(attack)||!m.isOriginalOrochimaruEncounter(encounter))throw Error("signed source pack");
  const c=document.createElement("canvas");c.width=400;c.height=280;document.body.append(c);const ctx=c.getContext("2d");
  const draw=(p,f,face=1,tick=0)=>{ctx.clearRect(0,0,400,280);if(!p.draw(ctx,f,200,220,face,tick))throw Error("source absent "+f);const b=ctx.getImageData(0,0,400,280).data;let n=0;for(let i=3;i<b.length;i+=4)if(b[i])n++;if(!n)throw Error("empty "+f);return n;};
  const poses=[...Array(12)].map((_,i)=>draw(motion,1,1,i));
  const opening=[1112,1115,1150,1200].map(f=>draw(motion,f));
  const reactions=[1004,1010,1022,1035,1040,1050,1059,1068,1092,1220,1253,1261,1280].map(f=>draw(encounter,f));
  const faces=["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]);
  let a=j.enterOrochimaruFirstJ({id:"orochimaru",actorSymbol:559,x:180,y:220,facing:1,pose:"idle",frame:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  a=j.stepOrochimaruFirstJ(a,{animation:true});a=j.stepOrochimaruFirstJ(a,{animation:true});
  const b=attack.attackArea(a.frame,a.x,a.y,a.facing),local=readStockFirstJFrame("ichigo",1).body,opt={animationTick:true,opposingPair:true};
  const target={fighterId:"ichigo",actorSymbol:642,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",x:b.x+b.width-local.x,y:a.y,facing:1};
  const hit=j.sampleOrochimaruFirstJContact(attack,a,{...target,x:target.x-.125},opt),miss=j.sampleOrochimaruFirstJContact(attack,a,{...target,x:target.x+.001},opt);
  if(!hit)throw Error("positive hit absent");
  const mirror=attack.attackArea(a.frame,a.x,a.y,-1),jPaint=[draw(attack,164),draw(attack,166),draw(attack,166,-1),draw(attack,178)];
  let calls=0;const rng=(...values)=>()=>values[calls++];
  const select=(role,rate,...rolls)=>{calls=0;const audio=encounter.voice(role,{rate,random:rng(...rolls)});return {audio,calls};};
  const hurt1=select("hurt",.5,.4,0),hurt2=select("hurt",.5,.4,.99),reject=select("hurt",.5,.50001),
   fly=select("hurtFly",1,.35),die=select("die",1,.1);calls=0;
  const busy=encounter.voice("hurt",{busy:true,random:rng(0,0)}),busyCalls=calls;
  const buffers=[attack.sound(166),motion.sound(1115),encounter.sound(1093),encounter.sound(1102),encounter.sound(1223),hurt1.audio,hurt2.audio,fly.audio,die.audio];
  const pcm=buffers.map(b=>[b.sampleRate,b.length,b.numberOfChannels]);
  const audio=new AudioContext();await audio.resume();const played=[];for(const b of buffers){const s=audio.createBufferSource();s.buffer=b;s.connect(audio.destination);s.start();played.push(b.length);}await audio.close();
  return {faces,poses,opening,reactions,hit,miss,b,mirror,jPaint,pcm,played,rolls:[hurt1.calls,hurt2.calls,reject.calls,fly.calls,die.calls,busyCalls],reject:reject.audio===null&&busy===null,
   before:attack.attackArea(165,a.x,a.y,1),after:attack.attackArea(168,a.x,a.y,1)};
 });
 assert.equal(r.hit.hitVO.power,20);assert.equal(r.hit.hitVO.hitType,1);assert.equal(r.hit.sourceFrame,166);assert.equal(r.hit.rect.width,.125);
 assert.equal(r.miss,null);assert.equal(r.before,null);assert.equal(r.after,null);
 assert(Math.abs(r.mirror.x+r.b.x+r.b.width-370)<1e-6);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.deepEqual(r.pcm.slice(5).map(a=>a[1]),[3037,4813,5621,15784]);
 assert.deepEqual(r.rolls,[2,2,1,1,1,0]);assert(r.reject);
 console.log(JSON.stringify(r));
 for(const [pattern,group] of [["**/stock-orochimaru-motion/actor.png*","Motion"],["**/stock-orochimaru-j1/sound-55.wav*","FirstJ"],["**/stock-orochimaru-encounter/sound-2.wav*","Encounter"]]){
  const p=await browser.newPage({serviceWorkers:"block"});await p.route(pattern,r=>r.abort());
  await p.goto(new URL("core/original-stock-orochimaru.mjs",url).href);
  assert.equal(await p.evaluate(async g=>{const m=await import("./original-stock-orochimaru.mjs");return await m["loadOriginalOrochimaru"+g]()===null;},group),true);await p.close();
 }
}finally{await browser.close();}
