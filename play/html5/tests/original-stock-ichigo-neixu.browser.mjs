import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-neixu.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-neixu.mjs"),J=await import("./stock-ichigo-neixu-first-j.mjs"),{readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const src=S.ICHIGO_NEIXU_SOURCE;
  const [motion,dash,j1,encounter]=await Promise.all([S.loadOriginalIchigoNeixuMotion(),S.loadOriginalIchigoNeixuDash(),S.loadOriginalIchigoNeixuFirstJ(),S.loadOriginalIchigoNeixuEncounter()]);
  if(!motion||!dash||!j1||!encounter)throw Error("source load");
  const c=document.createElement("canvas");c.width=800;c.height=650;document.body.append(c);const ctx=c.getContext("2d",{willReadFrequently:true});
  const draw=(pack,f,d=1,t=0)=>{ctx.clearRect(0,0,800,650);if(!pack.draw(ctx,f,400,570,d,t))throw Error("missing "+f);const a=ctx.getImageData(0,0,800,650).data;let ink=0;for(let k=3;k<a.length;k+=4)ink+=a[k]>0;return ink;};
  const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const banks=[[motion,[1,...range(10,25),...range(48,72),...range(1121,1185)]],[dash,range(28,41)],[j1,range(174,190)],[encounter,[...range(1014,1091),...range(1101,1111),...range(1201,1223),...range(1231,1251)]]];
  const blend=[];const native=ctx.drawImage;ctx.drawImage=function(...a){blend.push(this.globalCompositeOperation);return native.apply(this,a)};
  const drawCounts=banks.map(([pack,frames])=>[frames.length,frames.every(f=>draw(pack,f)>0)]);
  const audio=[];for(const [pack,f] of [[motion,1130],[motion,1132],[j1,178],[encounter,1101],[encounter,1111],[encounter,1207]]){
   const pcms=pack===motion?pack.sounds(f):[pack.sound(f)];for(const pcm of pcms){if(!pcm)throw Error("missing audio "+f);const off=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),node=off.createBufferSource();node.buffer=pcm;node.connect(off.destination);node.start();
   const render=await off.startRendering();audio.push([f,pcm.length,render.getChannelData(0).some(x=>x!==0)]);}
  }
  const a={id:"ichigo_neixu",actorSymbol:729,pose:"idle",frame:1,x:400,y:570,facing:1,vecX:0,vecY:0},opt={alive:true,grounded:true};
  let s=J.enterIchigoNeixuFirstJ(a,{attack:true},opt),timeline=[s];while(s.frame!==1){s=J.stepIchigoNeixuFirstJ(s,{animation:true});timeline.push(s);}
  const h=timeline.find(x=>x.frame===177),mark=j1.attackArea(h.frame,h.x,h.y,1),body=readStockFirstJFrame("naruto",1).body;
  const target={id:"naruto",actorSymbol:737,x:430,y:570,facing:1,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,canBeHit:true,hitGap:0},border=mark.x+mark.width-body.x;
  const hit=x=>J.sampleIchigoNeixuFirstJContact(j1,h,{...target,x},{animationTick:true,opposingPair:true});
  const left=j1.attackArea(177,400,570,-1),right=j1.attackArea(177,400,570,1);
  blend.length=0;draw(motion,1132);const open=blend.slice();blend.length=0;draw(motion,1185);const after=blend.slice();
  const result={src,drawCounts,audio,open,after,faces:["small","big","bar","win"].map(role=>[motion.face(role).width,motion.face(role).height]),timeline:timeline.map(x=>[x.frame,x.x,x.vecX,x.soundFrame]),windows:[176,177,178,179].map(f=>Boolean(j1.attackArea(f,400,570,1))),hit:hit(430),inside:!!hit(border-.001),outside:!!hit(border+.001),
   mirrored:Math.abs(left.x+left.width+right.x-800)<1e-9,wrong:!J.enterIchigoNeixuFirstJ({...a,id:"ichigo_wanjie",actorSymbol:1168},{attack:true},opt),fake:!J.readIchigoNeixuFirstJHitVO({...j1},h),handoff:J.stepIchigoNeixuFirstJ(timeline.find(x=>x.frame===182),{input:{attack:true}}).frame,
   idleCels:[...new Set(range(0,11).map(t=>draw(motion,1,1,t)))].length};
  for(const [pack]of banks)pack.dispose();return result;
 });
 assert.deepEqual([r.src.actor,r.src.outerFrame,r.src.speed,r.src.jumpPower,r.src.heavy],[729,3,9,15,3]);
 assert.deepEqual(r.open,["source-over","screen"]);assert.deepEqual(r.after,["source-over"]);assert(r.drawCounts.every(([n,ink])=>n>0&&ink));assert(r.audio.every(x=>x[2]));assert.deepEqual(r.audio.map(x=>x[1]),[8261,29372,41766,8064,8064,4700,46250]);
 assert.deepEqual(r.faces,[[50,48],[245,62],[102,64],[300,250]]);assert.deepEqual(r.windows,[false,true,true,false]);
 assert.equal(r.timeline.find(x=>x[0]===176)[2],4.5);assert.equal(r.timeline.find(x=>x[0]===178)[3],178);assert(Math.abs(r.timeline.find(x=>x[0]===182)[2]-1.8)<1e-8);assert.equal(r.timeline.at(-1)[0],1);
 assert(r.hit&&r.hit.hitVO.power===30&&r.hit.hitVO.hitx===3&&r.inside&&!r.outside&&r.mirrored&&r.wrong&&r.fake&&r.handoff===199&&r.idleCels>1);
 // Every pack independently fails closed if any source image is unavailable.
 for(const [name,fn] of [["motion","Motion"],["dash","Dash"],["j1","FirstJ"],["encounter","Encounter"]]){
  await page.route("**/stock-ichigo-neixu-"+name+"/actor.png",q=>q.abort());
  assert(await page.evaluate(async fn=>(await import("./original-stock-ichigo-neixu.mjs"))["loadOriginalIchigoNeixu"+fn]().then(x=>x===null),fn));
  await page.unroute("**/stock-ichigo-neixu-"+name+"/actor.png");
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
