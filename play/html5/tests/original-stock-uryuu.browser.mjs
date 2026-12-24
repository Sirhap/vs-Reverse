import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),j=await import("./stock-uryuu-first-j.mjs"),
   {readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const [motion,j1,enc,arrow]=await Promise.all([m.loadOriginalUryuuMotion(),m.loadOriginalUryuuFirstJ(),m.loadOriginalUryuuEncounter(),m.loadOriginalUryuuArrow()]);
  if(!m.isOriginalUryuuMotion(motion)||!m.isOriginalUryuuFirstJ(j1)||!m.isOriginalUryuuEncounter(enc)||!m.isOriginalUryuuArrow(arrow)||m.isOriginalUryuuArrow({...arrow}))throw Error("signed media");
  const c=document.createElement("canvas");c.width=400;c.height=260;document.body.append(c);const ctx=c.getContext("2d"),orig=ctx.drawImage;let calls=[];
  ctx.drawImage=function(im,...args){const t=this.getTransform();calls.push({cell:args.slice(0,4),dest:args.slice(4),matrix:[t.a,t.d,t.e,t.f]});return orig.apply(this,[im,...args]);};
  function draw(p,f,x=180,y=190,d=1,child=0){
   ctx.clearRect(0,0,c.width,c.height);calls=[];
   if(!p.draw(ctx,f,x,y,d,child))throw Error("missing pose "+f);
   const data=ctx.getImageData(0,0,c.width,c.height).data;let pixels=0;for(let i=3;i<data.length;i+=4)if(data[i])pixels++;
   if(!pixels)throw Error("unexpected empty original frame "+f);
   return {f,calls:calls.slice(),pixels};
  }
  const idle=[0,2,4].map(i=>draw(motion,1,180,190,1,i)),
   walk=[10,12,14,16,18,20,22,24,26].map(f=>draw(motion,f)),
   jump=[48,53,58,63,68,70].map(f=>draw(motion,f,180,190,1,1)),
   opening=[1069,1073,1078,1108,1110,1112,1138].map(f=>draw(motion,f)),
   strikes=[144,145,146,147,149,151,152,158,166].map(f=>draw(j1,f)),
   reactions=[961,967,985,987,998,1003,1013,1022,1031,1049,1059,1149,1152,1176,1179,1199].map(f=>draw(enc,f)),
   arrowPos=[1,2,3,5,6,7,8].map(f=>draw(arrow,f,180,120,1)),
   reverse=draw(arrow,1,180,120,-1);
  const opts={alive:true,grounded:true};
  function launch(d){
   let a=j.enterUryuuFirstJ({id:"uryuu",actorSymbol:387,x:180,y:190,facing:d,frame:1,pose:"idle",vecX:0,vecY:0},{attack:true},opts),b=null,trace=[];
   for(let i=0;i<5;i++){a=j.stepUryuuFirstJ(a,{animation:true});trace.push(a.frame);b??=j.spawnUryuuFirstArrow(j1,arrow,a);}
   if(!b||j.spawnUryuuFirstArrow(j1,arrow,a)!==null)throw Error("single source launch");
   return {a,b,trace};
  }
  const l=launch(1),r=launch(-1),initial=l.b,negative=r.b;
  let s=initial,seq=[];
  for(let i=0;i<4;i++){s=j.stepUryuuFirstArrow(arrow,s,{animation:true});seq.push([s.frame,s.x,s.hold]);}
  const box=arrow.bulletArea(s.x,s.y,s.facing),mirror=arrow.bulletArea(negative.x,negative.y,negative.facing),local=readStockFirstJFrame("ichigo",1).body;
  const victim={x:box.x+box.width-.125,y:box.y+1,width:5,height:5},miss={...victim,x:box.x+box.width+.001},op={animationTick:true,opposingPair:true};
  const cHit=j.sampleUryuuFirstArrow(arrow,s,victim,op),cMiss=j.sampleUryuuFirstArrow(arrow,s,miss,op);
  const hitFrames=[];let h=cHit.arrow;
  for(let i=0;i<4;i++){hitFrames.push([h.frame,h.x,h.phase]);h=j.stepUryuuFirstArrow(arrow,h,{animation:true});}
  let time=negative,ticks=0;while(time){time=j.stepUryuuFirstArrow(arrow,time,{animation:ticks%2===1});ticks++;}
  let end=l.a;while(end.pose!=="idle")end=j.stepUryuuFirstJ(end,{animation:true});
  const bodies=[motion.bodyArea(1,180,190,1),enc.bodyArea(985,180,190,1),enc.bodyArea(998,180,190,1)];
  const sounds=[j1.sound(149),motion.sound(1078),enc.sound(1049),enc.sound(1059),enc.sound(1152),...enc.voices("hurt"),...enc.voices("hurtFly"),...enc.voices("die")],audio=new AudioContext();
  for(const [f,id,gain] of [[1049,377,[13284,12989]],[1059,378,[21255,21845]]]){
   const data=await(await fetch("../assets/stock-uryuu-encounter/sound-"+id+".wav")).arrayBuffer(),a=enc.sound(f);
   const raw=await new OfflineAudioContext(1,1,a.sampleRate).decodeAudioData(data);
   for(let ch=0;ch<2;ch++)if(!raw.getChannelData(0).every((v,i)=>Math.abs(v*gain[ch]/32768-a.getChannelData(ch)[i])<1e-7))throw Error("source envelope");
  }
  await audio.resume();for(const buffer of sounds){const n=audio.createBufferSource();n.buffer=buffer;n.connect(audio.destination);n.start();}await audio.close();
  const out={idle,walk,jump,opening,strikes,reactions,arrowPos,reverse,initial,negative,seq,box,mirror,cHit,cMiss,hitFrames,hitRemoved:h===null,ticks,end,bodies,
    faces:["small","big","bar","win"].map(k=>[motion.face(k).width,motion.face(k).height]),formats:sounds.map(a=>[a.sampleRate,a.length,a.numberOfChannels]),local,
    illegalNoMelee:!j1.attackArea&&j1.isArrowLaunch(149)&&!j1.isArrowLaunch(150),launchTrace:l.trace};
  ctx.clearRect(0,0,c.width,c.height);j1.draw(ctx,149,90,190,1);arrow.draw(ctx,1,200,116,1);
  motion.dispose();j1.dispose();enc.dispose();arrow.dispose();out.stale=!m.isOriginalUryuuArrow(arrow)&&arrow.bulletArea(0,0,1)===null;
  return out;
 });
 assert.deepEqual(result.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.equal(new Set(result.idle.map(r=>r.calls[0].cell.join())).size,3);assert.equal(new Set(result.walk.map(r=>r.calls[0].cell.join())).size,8);
 assert(result.reverse.calls[0].matrix[0]<0);
 assert.deepEqual(result.launchTrace,[145,146,147,148,149]);assert.equal(result.initial.x,158.5);assert.equal(result.initial.y,115.8);assert.equal(result.negative.x,200.5);
 assert.deepEqual(result.seq.map(a=>a[0]),[2,3,1,2]);assert.deepEqual(result.seq.map(a=>a[1]),[166,173.5,181,188.5]);
 assert.equal(result.box.width,61);assert(Math.abs(result.cHit.rect.width-.125)<1e-7);assert.equal(result.cHit.hitVO.power,20);assert.equal(result.cHit.hitVO.hitType,4);assert.equal(result.cMiss,null);
 assert.deepEqual(result.hitFrames.map(a=>a[0]),[5,6,7,8]);assert(result.hitFrames.every(a=>a[1]===188.5));assert(result.hitRemoved&&result.ticks===18&&result.end.frame===1&&result.illegalNoMelee&&result.stale);
 assert.equal(result.bodies[2],null);assert.deepEqual(result.bodies[0],result.bodies[1]);
 assert.deepEqual(result.formats,[[22050,9868,1],[22050,45511,1],[11025,8064,2],[22050,1636,2],[22050,60328,1],[22050,16405,1],[22050,14288,1],[22050,12172,1],[22050,30694,1]]);
 if(process.env.BVN_URYUU_SCREENSHOT)await page.locator("canvas").screenshot({path:process.env.BVN_URYUU_SCREENSHOT});
 for(const [file,group] of [["motion/uryuu-m.png","Motion"],["j1/sound-73.wav","FirstJ"],["arrow/actor.png","Arrow"],["encounter/sound-1.wav","Encounter"]]){
  const bad=await browser.newPage({serviceWorkers:"block"});await bad.route("**/stock-uryuu-"+file,r=>r.abort());await bad.goto(new URL("core/original-stock-uryuu.mjs",url).href);
  assert(await bad.evaluate(async g=>await(await import("./original-stock-uryuu.mjs"))["loadOriginalUryuu"+g]()===null,group));await bad.close();
 }
 console.log(JSON.stringify({faces:result.faces,launch:result.initial,reverseLaunch:result.negative,flight:result.seq,cHit:result.cHit,cMiss:result.cMiss,cachedBody:result.bodies,hitFrames:result.hitFrames,ticks:result.ticks,formats:result.formats,missing4:true,noMelee:true}));
}finally{await browser.close();}
