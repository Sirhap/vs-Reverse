import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-juggo.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const m=await import("./original-stock-juggo.mjs"),j=await import("./stock-juggo-first-j.mjs"),
   {readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const [motion,attack,encounter]=await Promise.all([m.loadOriginalJuggoMotion(),m.loadOriginalJuggoFirstJ(),m.loadOriginalJuggoEncounter()]);
  if(!m.isOriginalJuggoMotion(motion)||!m.isOriginalJuggoFirstJ(attack)||!m.isOriginalJuggoEncounter(encounter))throw Error("signed pack");
  const c=document.createElement("canvas");c.width=400;c.height=280;document.body.append(c);
  const ctx=c.getContext("2d"),pixels=()=>{const b=ctx.getImageData(0,0,c.width,c.height).data;let count=0,white=0;for(let i=0;i<b.length;i+=4)if(b[i+3]){count++;if(b[i]===255&&b[i+1]===255&&b[i+2]===255)white++;}return {count,white};};
  const draw=(pack,frame,face=1,tick=0)=>{ctx.clearRect(0,0,400,280);if(!pack.draw(ctx,frame,200,220,face,tick))throw Error("source absent "+frame);const p=pixels();if(!p.count)throw Error("no pixels "+frame);return p;};
  const poses=[...Array(12)].map((_,i)=>draw(motion,1,1,i).count);
  const opening=[1170,1172,1200,1238].map(f=>draw(motion,f).count);
  const reactions=[1061,1068,1085,1098,1105,1114,1121,1129,1147,1258,1259,1260,1288].map(f=>[f,draw(encounter,f)]);
  const faces=["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]);
  const a0={id:"juggo",actorSymbol:505,x:180,y:220,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const opt={animationTick:true,opposingPair:true};
  let a=j.enterJuggoFirstJ(a0,{attack:true},{alive:true,grounded:true});
  a=j.stepJuggoFirstJ(a,{animation:true});
  const box=attack.attackArea(a.frame,a.x,a.y,a.facing),local=readStockFirstJFrame("ichigo",1).body;
  const target={fighterId:"ichigo",actorSymbol:642,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",
   x:box.x+box.width-local.x,y:a.y,facing:1};
  const hit=j.sampleJuggoFirstJContact(attack,a,{...target,x:target.x-.125},opt);
  if(!hit)throw Error("original positive overlap absent");
  const miss=j.sampleJuggoFirstJContact(attack,a,{...target,x:target.x+.001},opt);
  const mirrored=attack.attackArea(a.frame,a.x,a.y,-1);
  const firstJArt=[draw(attack,120),draw(attack,121),draw(attack,121,-1),draw(attack,133)];
  const buffers=[attack.sound(121),motion.sound(46),motion.sound(1172),encounter.sound(1148),encounter.sound(1154),encounter.sound(1261),encounter.voice("hurt")];
  const pcm=buffers.map(b=>[b.sampleRate,b.length,b.numberOfChannels]);
  const audio=new AudioContext();await audio.resume();const played=[];for(const b of buffers){const s=audio.createBufferSource();s.buffer=b;s.connect(audio.destination);s.start();played.push(b.length);}await audio.close();
  const result={poses,opening,reactions,faces,hit,miss,mirrored,box,firstJArt,pcm,played,before:attack.attackArea(120,a.x,a.y,1),after:attack.attackArea(123,a.x,a.y,1)};
  motion.dispose();attack.dispose();encounter.dispose();return result;
 });
 assert.equal(result.hit.hitVO.power,40);assert.equal(result.hit.hitVO.hitType,2);assert.equal(result.hit.sourceFrame,121);
 assert.equal(result.miss,null);assert.equal(result.before,null);assert.equal(result.after,null);
 assert(Math.abs(result.mirrored.x+result.box.x+result.box.width-360)<1e-6);
 assert(result.reactions.find(([f])=>f===1258)[1].white>0);
 assert.deepEqual(result.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.deepEqual(result.pcm[0],[44100,8064,1]);assert.equal(result.pcm[1][2],2);assert.equal(result.pcm[6][1],5582);
 console.log(JSON.stringify(result));
 for(const [pattern,group] of [["**/stock-juggo-motion/actor.png*","Motion"],["**/stock-juggo-j1/sound-53.wav*","FirstJ"],["**/stock-juggo-encounter/actor.png*","Encounter"]]){
  const p=await browser.newPage({serviceWorkers:"block"});await p.route(pattern,r=>r.abort());
  await p.goto(new URL("core/original-stock-juggo.mjs",url).href);
  assert.equal(await p.evaluate(async g=>{const m=await import("./original-stock-juggo.mjs");return await m["loadOriginalJuggo"+g]()===null;},group),true);
  await p.close();
 }
}finally{await browser.close();}
