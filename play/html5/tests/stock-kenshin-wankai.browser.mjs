import {createRequire} from "node:module";
import assert from "node:assert/strict";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=process.env.BVN_PREVIEW_URL??"http://127.0.0.1:8080/html5/";
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage();await page.goto(new URL("core/stock-training-kenshin-wankai.mjs",root).href);
 const r=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import("./stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),S=await import("./stock-training-kenshin-wankai.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"kenshin",seat:2,training:true});if(!e)throw Error("actual complete original candidate required");
  const pack=e.kenshinWankai,h=createTrainingCandidateHooks(e),camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},v=createLocalStockActor("ichigo",{slot:"p1",x:600,y:570,facing:-1});
  const spawn=qi=>({...createLocalStockActor("kenshin",{slot:"p2",x:500,y:570,facing:1}),qi});
  const c=(t,animation=false,extra={})=>({mode:40,stage,camera,animation,actionEnabled:true,tick:t,outerTick:t,...extra});
  const step=(a,input,t=1,animation=false)=>h.stepActor(a,v,input,c(t,animation));
  const chord={attack:true,jump:true},signed=(a,i=chord,opts={})=>S.stepTrainingKenshinWankai(e,a,i,c(1,false,opts)),a=spawn(300);
  const old=step(a,{attack:true}),second=step(old,{},2,true),third=step(second,{},3,true);
  const early=[old,second,third].map(q=>[q.frame,signed(q)?.actor?.frame??null]);
  const rejected={low:step(spawn(299),chord).qi,lowFrame:step(spawn(299),chord).frame,directional:[signed(a,{...chord,up:true}),signed(a,{...chord,down:true})].every(x=>x===null),
   earlyDirectional:signed(old,{...chord,up:true})?.blocked===true,earlyLow:signed({...old,qi:299})?.blocked===true,
   unowned:!S.stepTrainingKenshinWankai({...e,kenshinWankai:{...pack}},a,chord,c(1)),
   wrongRole:!signed({...a,id:"ichigo"}),wrongSymbol:!signed({...a,actorSymbol:1411}),wrongSeat:!signed({...a,slot:"p1"}),disabled:!signed(a,chord,{actionEnabled:false}),wrongMode:!signed(a,chord,{mode:12}),air:!signed({...a,grounded:false}),
   falseClock:!S.ownsKenshinWankai(e,{...signed(a).actor,kenshinTransform:{...signed(a).actor.kenshinTransform}})};
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=650;const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const range=(x,y)=>Array.from({length:y-x+1},(_,i)=>i+x),draw=(actor,f,d=1,t=0)=>{ctx.clearRect(0,0,800,650);if(!pack.draw(ctx,actor,f,400,570,d,t))throw Error("missing "+actor+":"+f);const data=ctx.getImageData(0,0,800,650).data;let ink=0,hash=0;for(let i=3;i<data.length;i+=4){if(data[i]){ink++;hash=(Math.imul(hash,31)+i+data[i-1])|0;}}return [ink,hash];};
  const oldFrames=range(1069,1090),newFrames=[1,...range(10,22),...range(42,67),...range(154,172),...range(1233,1245),...range(1314,1357)];
  const art=[oldFrames.every(f=>draw(618,f)[0]>0),newFrames.every(f=>draw(1411,f)[0]>0),new Set(range(0,7).map(t=>draw(1411,1,1,t)[1])).size,
    new Set(range(0,1).map(t=>draw(1411,10,1,t)[1])).size];
  const geometry={openingEmpty:!pack.bodyArea(618,1073,400,570,1)&&!pack.bodyArea(1411,1314,400,570,1),frames:range(154,159).map(f=>!!pack.attackArea(1411,f,400,570,1)),body:pack.bodyArea(1411,1,400,570,1)};
  const left=pack.attackArea(1411,156,400,570,-1),right=pack.attackArea(1411,156,400,570,1);geometry.mirror=Math.abs(left.x+left.width+right.x-800)<1e-8;
  const pcm=[];for(const id of [647,1404,1405,1382]){const p=pack.sound(id),o=new OfflineAudioContext(p.numberOfChannels,p.length,p.sampleRate),n=o.createBufferSource();n.buffer=p;n.connect(o.destination);n.start();const rendered=await o.startRendering();pcm.push([id,p.sampleRate,p.length,p.numberOfChannels,rendered.getChannelData(0).some(x=>x!==0)]);}
  e.dispose();return {rejected,early,art,geometry,pcm};
 });
 console.log(JSON.stringify(r));assert.deepEqual(r.early,[[156,1069],[157,1069],[158,null]]);
 assert.equal(r.rejected.low,299);assert.equal(r.rejected.lowFrame,1);assert(Object.entries(r.rejected).filter(([k])=>!["low","lowFrame"].includes(k)).every(([,v])=>v===true));
 assert(r.art[0]&&r.art[1]&&r.art[2]>1&&r.art[3]===2);assert(r.geometry.openingEmpty&&r.geometry.mirror&&r.geometry.body.width>0);assert.deepEqual(r.geometry.frames,[false,false,true,true,false,false]);
 assert.deepEqual(r.pcm,[[647,44100,8064,1,true],[1404,11025,7488,1,true],[1405,11025,11520,1,true],[1382,11025,5184,2,true]]);
 for(const asset of ["actor.png","sound-1405.wav"]){
  const route="**/stock-kenshin-wankai/"+asset;await page.route(route,q=>q.abort());
  assert(await page.evaluate(async()=>{const {loadOriginalKenshinWankai}=await import("./original-stock-kenshin-wankai.mjs");return (await loadOriginalKenshinWankai())===null;}),asset);
  await page.unroute(route);
 }
 console.log("source admission, original authored media, missing image/audio fail closed");
}finally{await browser.close();}
