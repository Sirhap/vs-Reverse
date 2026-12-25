import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-xuhua.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-xuhua.mjs"),J=await import("./stock-ichigo-xuhua-first-j.mjs"),{readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const src=S.ICHIGO_XUHUA_SOURCE;
  const [motion,dash,j1,encounter]=await Promise.all([S.loadOriginalIchigoXuhuaMotion(),S.loadOriginalIchigoXuhuaDash(),S.loadOriginalIchigoXuhuaFirstJ(),S.loadOriginalIchigoXuhuaEncounter()]);
  if(!motion||!dash||!j1||!encounter)throw Error("source load");
  const c=document.createElement("canvas");c.width=800;c.height=650;document.body.append(c);const ctx=c.getContext("2d",{willReadFrequently:true});
  const draw=(pack,f,d=1,t=0)=>{ctx.clearRect(0,0,800,650);if(!pack.draw(ctx,f,400,570,d,t))throw Error("missing "+f);const a=ctx.getImageData(0,0,800,650).data;let ink=0;for(let k=3;k<a.length;k+=4)ink+=a[k]>0;return ink;};
  const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const banks=[[motion,[1,...range(10,17),...range(44,69),...range(982,1039)]],[dash,range(30,38)],[j1,range(126,138)],[encounter,[...range(865,949),...range(958,968),...range(1059,1081),...range(1099,1125)]]];
  const drawCounts=banks.map(([pack,frames])=>[frames.length,frames.every(f=>draw(pack,f)>0)]);
  const audio=[];for(const [pack,f] of [[motion,990],[j1,130],[encounter,911],[encounter,958],[encounter,968]]){
   const pcms=pack===motion?pack.sounds(f):[pack.sound(f)];for(const pcm of pcms){if(!pcm)throw Error("missing audio "+f);const off=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),node=off.createBufferSource();node.buffer=pcm;node.connect(off.destination);node.start();
   const render=await off.startRendering();audio.push([f,pcm.length,render.getChannelData(0).some(x=>x!==0)]);}
  }
  const a={id:"ichigo_xuhua",actorSymbol:2310,pose:"idle",frame:1,x:400,y:570,facing:1,vecX:0,vecY:0},opt={alive:true,grounded:true};
  let s=J.enterIchigoXuhuaFirstJ(a,{attack:true},opt),timeline=[s];while(s.frame!==1){s=J.stepIchigoXuhuaFirstJ(s,{animation:true});timeline.push(s);}
  const h=timeline.find(x=>x.frame===128),mark=j1.attackArea(h.frame,h.x,h.y,1),body=readStockFirstJFrame("naruto",1).body;
  const target={id:"naruto",actorSymbol:737,x:430,y:570,facing:1,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,canBeHit:true,hitGap:0},border=mark.x+mark.width-body.x;
  const hit=x=>J.sampleIchigoXuhuaFirstJContact(j1,h,{...target,x},{animationTick:true,opposingPair:true});
  const left=j1.attackArea(128,400,570,-1),right=j1.attackArea(128,400,570,1);
  const result={src,drawCounts,audio,faces:["small","big","bar","win"].map(role=>[motion.face(role).width,motion.face(role).height]),timeline:timeline.map(x=>[x.frame,x.x,x.vecX,x.soundFrame]),windows:[127,128,129,130].map(f=>Boolean(j1.attackArea(f,400,570,1))),hit:hit(430),inside:!!hit(border-.001),outside:!!hit(border+.001),
   mirrored:Math.abs(left.x+left.width+right.x-800)<1e-9,wrong:!J.enterIchigoXuhuaFirstJ({...a,id:"ichigo_wanjie",actorSymbol:1168},{attack:true},opt),fake:!J.readIchigoXuhuaFirstJHitVO({...j1},h),handoff:J.stepIchigoXuhuaFirstJ(timeline.find(x=>x.frame===132),{input:{attack:true}}).frame,
   idleCels:[...new Set(range(0,11).map(t=>draw(motion,1,1,t)))].length};
  for(const [pack]of banks)pack.dispose();return result;
 });
 assert.deepEqual([r.src.actor,r.src.outerFrame,r.src.speed,r.src.jumpPower,r.src.heavy],[2310,5,14,19,4]);
 assert(r.drawCounts.every(([n,ink])=>n>0&&ink));assert(r.audio.every(x=>x[2]));assert.deepEqual(r.audio.map(x=>x[1]),[27445,31505,8064,11635,8064,4700]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.deepEqual(r.windows,[false,true,true,false]);
 assert.equal(r.timeline.find(x=>x[0]===128)[2],14);assert.equal(r.timeline.find(x=>x[0]===130)[3],130);assert(Math.abs(r.timeline.find(x=>x[0]===132)[2]-8.4)<1e-8);assert.equal(r.timeline.at(-1)[0],1);
 assert(r.hit&&r.hit.hitVO.power===30&&r.hit.hitVO.hitx===5&&r.inside&&!r.outside&&r.mirrored&&r.wrong&&r.fake&&r.handoff===143&&r.idleCels>1);
 // Every pack independently fails closed if any source image is unavailable.
 for(const [name,fn] of [["motion","Motion"],["dash","Dash"],["j1","FirstJ"],["encounter","Encounter"]]){
  await page.route("**/stock-ichigo-xuhua-"+name+"/actor.png",q=>q.abort());
  assert(await page.evaluate(async fn=>(await import("./original-stock-ichigo-xuhua.mjs"))["loadOriginalIchigoXuhua"+fn]().then(x=>x===null),fn));
  await page.unroute("**/stock-ichigo-xuhua-"+name+"/actor.png");
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
