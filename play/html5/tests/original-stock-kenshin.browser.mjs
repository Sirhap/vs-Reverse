import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-kenshin.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-kenshin.mjs"),J=await import("./stock-kenshin-first-j.mjs"),{readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const src=S.KENSHIN_SOURCE;
  const [motion,dash,j1,encounter,chain]=await Promise.all([S.loadOriginalKenshinMotion(),S.loadOriginalKenshinDash(),S.loadOriginalKenshinFirstJ(),S.loadOriginalKenshinEncounter(),S.loadOriginalKenshinChain()]);
  if(!motion||!dash||!j1||!encounter||!chain)throw Error("source load");
  const c=document.createElement("canvas");c.width=800;c.height=650;document.body.append(c);const ctx=c.getContext("2d",{willReadFrequently:true});
  const draw=(pack,f,d=1,t=0)=>{ctx.clearRect(0,0,800,650);if(!pack.draw(ctx,f,400,570,d,t))throw Error("missing "+f);const a=ctx.getImageData(0,0,800,650).data;let ink=0;for(let k=3;k<a.length;k+=4)ink+=a[k]>0;return ink;};
  const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const banks=[[motion,[1,...range(10,20),...range(43,67),...range(932,992)]],[dash,range(27,37)],[j1,range(156,170)],[encounter,[...range(828,896),...range(912,922),...range(1012,1036),...range(1042,1062)]]];
  const blend=[];const native=ctx.drawImage;ctx.drawImage=function(...a){blend.push(this.globalCompositeOperation);return native.apply(this,a)};
  const drawCounts=banks.map(([pack,frames])=>[frames.length,frames.every(f=>(draw(pack,f)>0)===(pack!==dash||![29,30,31].includes(f)))]);
  const audio=[];for(const [pack,f] of [[motion,937],[motion,965],[j1,160],[encounter,914],[encounter,922],[encounter,1024]]){
   const pcms=pack===motion?pack.sounds(f):[pack.sound(f)];for(const pcm of pcms){if(!pcm)throw Error("missing audio "+f);const off=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),node=off.createBufferSource();node.buffer=pcm;node.connect(off.destination);node.start();
   const render=await off.startRendering();audio.push([f,pcm.length,render.getChannelData(0).some(x=>x!==0),pcm.numberOfChannels]);}
  }
  const a={id:"kenshin",actorSymbol:618,pose:"idle",frame:1,x:400,y:570,facing:1,vecX:0,vecY:0},opt={alive:true,grounded:true};
  let s=J.enterKenshinFirstJ(a,{attack:true},opt),timeline=[s];while(s.frame!==1){s=J.stepKenshinFirstJ(s,{animation:true});timeline.push(s);}
  const h=timeline.find(x=>x.frame===158),mark=j1.attackArea(h.frame,h.x,h.y,1),body=readStockFirstJFrame("naruto",1).body;
  const target={id:"naruto",actorSymbol:737,x:430,y:570,facing:1,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,canBeHit:true,hitGap:0},border=mark.x+mark.width-body.x;
  const hit=x=>J.sampleKenshinFirstJContact(j1,h,{...target,x},{animationTick:true,opposingPair:true});
  const left=j1.attackArea(158,400,570,-1),right=j1.attackArea(158,400,570,1);
  blend.length=0;draw(motion,937);const open=blend.slice();blend.length=0;draw(motion,965);const after=blend.slice();
  const result={src,drawCounts,audio,open,after,faces:["small","big","bar","win"].map(role=>[motion.face(role).width,motion.face(role).height]),timeline:timeline.map(x=>[x.frame,x.x,x.vecX,x.soundFrame]),windows:[157,158,159,160].map(f=>Boolean(j1.attackArea(f,400,570,1))),hit:hit(430),inside:!!hit(border-.001),outside:!!hit(border+.001),
   mirrored:Math.abs(left.x+left.width+right.x-800)<1e-9,wrong:!J.enterKenshinFirstJ({...a,id:"ichigo_wanjie",actorSymbol:1168},{attack:true},opt),fake:!J.readKenshinFirstJHitVO({...j1},h),handoff:J.stepKenshinFirstJ(timeline.find(x=>x.frame===164),{input:{attack:true},chainPack:chain}).frame,
   noPack:J.stepKenshinFirstJ(timeline.find(x=>x.frame===164),{input:{attack:true}}).frame,
   idleCels:[...new Set(range(0,11).map(t=>draw(motion,1,1,t)))].length};
  for(const [pack]of banks)pack.dispose();chain.dispose();return result;
 });
 assert.deepEqual([r.src.actor,r.src.outerFrame,r.src.speed,r.src.jumpPower,r.src.heavy],[618,2,12,17,2]);
 assert.deepEqual(r.open,["source-over","source-over"]);assert.deepEqual(r.after,["source-over"]);assert(r.drawCounts.every(([n,ink])=>n>0&&ink));assert(r.audio.every(x=>x[2]));assert.deepEqual(r.audio.map(x=>x[1]),[7488,11520,5184,8064,8064,4700,55296]);
 assert.equal(r.audio.find(a=>a[0]===965)[3],2);assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.deepEqual(r.windows,[false,true,true,false]);
 assert.equal(r.timeline.find(x=>x[0]===158)[2],6);assert.equal(r.timeline.find(x=>x[0]===160)[3],160);assert(Math.abs(r.timeline.find(x=>x[0]===164)[2]-2.4)<1e-8);assert.equal(r.timeline.at(-1)[0],1);
 assert(r.hit&&r.hit.hitVO.power===20&&r.hit.hitVO.hitType===2&&r.hit.hitVO.hitx===2&&r.inside&&!r.outside&&r.mirrored&&r.wrong&&r.fake&&r.handoff===174&&r.noPack===164&&r.idleCels>1);
 // Every pack independently fails closed if any source image is unavailable.
 for(const [name,fn] of [["motion","Motion"],["dash","Dash"],["j1","FirstJ"],["encounter","Encounter"],["chain","Chain"]]){
  await page.route("**/stock-kenshin-"+name+"/actor.png",q=>q.abort());
  assert(await page.evaluate(async fn=>(await import("./original-stock-kenshin.mjs"))["loadOriginalKenshin"+fn]().then(x=>x===null),fn));
  await page.unroute("**/stock-kenshin-"+name+"/actor.png");
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
