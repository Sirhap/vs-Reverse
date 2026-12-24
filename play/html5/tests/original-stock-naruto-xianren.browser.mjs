import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-naruto-xianren.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const m=await import("./original-stock-naruto-xianren.mjs"),j=await import("./stock-naruto-xianren-first-j.mjs"),
    {readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const [motion,j1,encounter]=await Promise.all([m.loadOriginalNarutoXianrenMotion(),m.loadOriginalNarutoXianrenFirstJ(),m.loadOriginalNarutoXianrenEncounter()]);
  if(!m.isOriginalNarutoXianrenMotion(motion)||!m.isOriginalNarutoXianrenFirstJ(j1)||!m.isOriginalNarutoXianrenEncounter(encounter)||
    m.isOriginalNarutoXianrenMotion(j1)||m.isOriginalNarutoXianrenMotion({...motion}))throw Error("source signature");
  const c=document.createElement("canvas");c.width=400;c.height=300;document.body.append(c);
  const ctx=c.getContext("2d"),original=ctx.drawImage;let calls=[];
  ctx.drawImage=function(im,...a){const t=this.getTransform();calls.push({cell:a.slice(0,4),matrix:[t.a,t.d,t.e,t.f],alpha:this.globalAlpha});return original.apply(this,[im,...a]);};
  const draw=(pack,f,d=1,tick=0)=>{
    ctx.clearRect(0,0,400,300);calls=[];
    if(!pack.draw(ctx,f,200,220,d,tick))throw Error("source absent "+f);
    const rgba=ctx.getImageData(0,0,400,300).data;let n=0,x0=400,x1=0;
    for(let i=3;i<rgba.length;i+=4)if(rgba[i]){n++;const x=((i-3)/4)%400;x0=Math.min(x0,x);x1=Math.max(x1,x);}
    if(!n)throw Error("source transparent "+f);
    return {f,n,x0,x1,calls:calls.slice()};
  };
  const poses=[0,3,6,9].map(i=>draw(motion,1,1,i)),walk=[10,14,22,24].map(f=>draw(motion,f)),
   air=[draw(motion,55,1,1),...Array.from({length:6},(_,i)=>draw(motion,60,1,i)),draw(motion,65,-1,4),draw(motion,74)],
   opening=[1182,1187,1192,1207,1227].map(f=>draw(motion,f)),
   reactions=[1073,1074,1079,1091,1104,1109,1119,1128,1137,1159,1170,1241,1244,1257,1276,1284,1304].map(f=>draw(encounter,f)),
   attack=[draw(j1,147),draw(j1,148),draw(j1,148,-1),draw(j1,150),draw(j1,158),draw(j1,45),draw(j1,46)];
  const base={id:"naruto_xianren",actorSymbol:539,x:180,y:220,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
  const a=j.stepNarutoXianrenFirstJ(j.enterNarutoXianrenFirstJ(base,{attack:true},{alive:true,grounded:true}),{animation:true});
  const box=j1.attackArea(a.frame,a.x,a.y,a.facing),mirrored=j1.attackArea(a.frame,a.x,a.y,-1),local=readStockFirstJFrame("ichigo",1).body;
  const target={fighterId:"ichigo",actorSymbol:642,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",
    x:box.x+box.width-local.x,y:a.y,facing:1},opt={animationTick:true,opposingPair:true};
  const hit=j.sampleNarutoXianrenFirstJContact(j1,a,{...target,x:target.x-.125},opt),
    miss=j.sampleNarutoXianrenFirstJContact(j1,a,{...target,x:target.x+.001},opt);
  const frames=[147,148,149,150,158,45,46].map(f=>[f,j1.attackArea(f,180,220,1)]);
  const sounds=[j1.sound(150),motion.sound(1187),motion.sound(1201),encounter.sound(1248),encounter.sound(1257)];
  const raw=await (await fetch("../assets/stock-naruto-xianren-motion/sound-163.wav")).arrayBuffer(),
    mono=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw),input=mono.getChannelData(0);
  for(const buffer of [sounds[1],sounds[3]])for(let ch=0;ch<2;ch++){
   const dest=buffer.getChannelData(ch),gain=(ch===0?16532:15646)/32768;
   for(let i=0;i<9792;i++)if(Math.abs(dest[i]-input[i]*gain*Math.max(0,1-i*4/33366))>1e-7)throw Error("original timed sound envelope");
  }
  const audio=new AudioContext();await audio.resume();const played=[];
  for(const b of sounds){const node=audio.createBufferSource();node.buffer=b;node.connect(audio.destination);node.start();played.push(b.length);}
  await audio.close();
  const out={poses,walk,air,opening,reactions,attack,hit,miss,box,mirrored,frames,
    bodies:[1073,1074,1091,1104].map(f=>encounter.bodyArea(f,180,220,1)),
    faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),
    noVoice:encounter.voice("hurt")===null&&encounter.voice("hurtFly")===null&&encounter.voice("die")===null,
    pcm:sounds.map(b=>[b.sampleRate,b.length,b.numberOfChannels]),played,
    endAbsent:!motion.draw(ctx,1228,200,220,1)&&!j1.draw(ctx,159,200,220,1)&&!encounter.draw(ctx,1277,200,220,1)};
  draw(motion,60,1,4);
  motion.dispose();j1.dispose();encounter.dispose();
  if(m.isOriginalNarutoXianrenMotion(motion)||motion.draw(ctx,1,200,220,1))throw Error("stale source");
  return out;
 });
 assert.equal(result.hit.hitVO.power,30);assert.equal(result.hit.hitVO.hurtTime,250);assert.equal(result.hit.sourceFrame,148);
 assert.equal(result.miss,null);assert(Math.abs(result.hit.rect.width-.125)<1e-7);
 assert(Math.abs(result.mirrored.x+result.box.x+result.box.width-360)<1e-6);
 assert.deepEqual(result.frames.filter(([,r])=>r).map(([f])=>f),[148,149]);
 assert.equal(result.bodies[0],null);assert(result.bodies[1]&&result.bodies[2]);assert.equal(result.bodies[3],null);
 assert.deepEqual(result.faces,[[50,49],[245,62],[102,64],[300,250]]);
 assert.deepEqual(result.pcm,[[44100,8064,1],[11025,9792,2],[11025,12614,1],[11025,9792,2],[11025,6233,1]]);
 assert(result.noVoice&&result.endAbsent);
 // Actual Canvas three source child layers retain middle depth across all six
 // cells, while outer F55 has one child and 1182/1244 have two outer layers.
 const inner=result.air.slice(1,7);
 assert(inner.every(r=>r.calls.length===3));assert.equal(result.air[0].calls.length,1);
 assert.deepEqual(inner[0].calls,inner[1].calls);assert.deepEqual(inner[2].calls,inner[3].calls);
 assert.deepEqual(inner[4].calls,inner[5].calls);assert.notDeepEqual(inner[0].calls,inner[2].calls);
 assert(inner.slice(1).every(r=>r.calls[1].cell.join()===inner[0].calls[1].cell.join()));
 assert.equal(result.opening[0].calls.length,2);assert.equal(result.opening[2].calls.length,1);
 assert.equal(result.reactions.find(r=>r.f===1244).calls.length,2);assert(result.reactions.find(r=>r.f===1159).calls[0].matrix[0]<0);
 assert(result.attack[2].calls[0].matrix[0]<0);
 if(process.env.BVN_NARUTO_XIANREN_SCREENSHOT)await page.locator("canvas").screenshot({path:process.env.BVN_NARUTO_XIANREN_SCREENSHOT});
 for(const [path,group] of [["motion/actor.png","Motion"],["j1/sound-57.wav","FirstJ"],["encounter/actor.png","Encounter"]]){
  const broken=await browser.newPage({serviceWorkers:"block"});await broken.route("**/stock-naruto-xianren-"+path+"*",r=>r.abort());
  await broken.goto(new URL("core/original-stock-naruto-xianren.mjs",url).href);
  assert.equal(await broken.evaluate(async g=>{const m=await import("./original-stock-naruto-xianren.mjs");return await m["loadOriginalNarutoXianren"+g]()===null;},group),true);
  await broken.close();
 }
 console.log(JSON.stringify({faces:result.faces,hit:result.hit,miss:result.miss,body:result.bodies,
   sourceChildLayers:inner.map(r=>r.calls.map(c=>c.cell)),openingLayers:result.opening.map(r=>r.calls.length),
   reactions:result.reactions.map(r=>[r.f,r.n]),pcm:result.pcm,played:result.played,missing3:true}));
}finally{await browser.close();}
