import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-sasuke-curse-opening.mjs",root).href);
 const rows=await p.evaluate(async()=>{
  const {acceptSasukeCurseOpening:accept,stepSasukeCurseOpening:step,isSasukeCurseOpening:is}=await import(location.href);
  const {enterSasukeWankai:enter,stepSasukeWankai:advance}=await import("./stock-sasuke-wankai.mjs"),{loadOriginalSasukeWankai}=await import("./original-stock-sasuke-wankai.mjs"),{loadOriginalSasukeZyMotion,loadOriginalSasukeZyFirstJ}=await import("./original-stock-sasuke-zy.mjs"),[before,after,wrong]=await Promise.all([loadOriginalSasukeWankai(),loadOriginalSasukeZyMotion(),loadOriginalSasukeZyFirstJ()]),out=[];
  for(const d of [-1,1]){
   let old=enter(before,{id:"sasuke",actorSymbol:548,actionState:0,alive:true,grounded:true,active:"move",pose:"idle",x:200,y:200,facing:d,qi:300},{attack:true,jump:true});
   while(old.frame<1170)old=advance(before,old,{animation:true,worldRan:!old.casterOnly});
   if(accept(before,old,after))throw Error("early");const req=advance(before,old,{animation:true,worldRan:false});
   if(accept(before,{...req},after)||accept(before,req,wrong))throw Error("foreign");
   let s=accept(before,req,after);if(!is(after,s)||s.actorSymbol!==966||s.frame!==886||s.actionState!==50||s.qi!==0||s.facing!==d||s.x!==200||s.y!==200||accept(before,req,after)||accept(before,advance(before,old,{animation:true,worldRan:false}),after))throw Error("signed transaction");
   const c=new OffscreenCanvas(450,430).getContext("2d",{willReadFrequently:true}),pcm=new OfflineAudioContext(2,110250,44100),ev=[],sources=[];let drawings=0,wall=0;
   while(s.pose==="opening"&&wall<120){
    c.clearRect(0,0,450,430);if(!after.draw(c,s.frame,s.x,s.y,s.facing,s.childFrame)||!c.getImageData(0,0,450,430).data.some((v,i)=>i%4===3&&v))throw Error("drawing "+s.frame);drawings++;
    if(step(after,s,{paused:true,animation:true})!==s)throw Error("pause");
    if(s.frame===922&&step(after,s,{animation:true,worldRan:false})!==s)throw Error("premature second clock");
    s=step(after,s,{animation:++wall%2===0,worldRan:!s.casterOnly});if(!s.event)continue;
    ev.push([s.event.type,s.frame]);if(s.event.type==="sounds")for(const sample of s.event.buffers){const node=pcm.createBufferSource();node.buffer=sample;node.connect(pcm.destination);node.start(0);sources.push(sample.length);}
   }
   const rendered=await pcm.startRendering();if(!rendered.getChannelData(0).some(v=>v!==0)||s.frame!==1||s.childFrame!==3||s.pose!=="idle"||s.casterOnly||!s.allowBeHit||!after.bodyArea(1,s.x,s.y,d))throw Error("real end");
   out.push({d,drawings,ev,sources});
  }
  after.dispose();before.dispose();wrong.dispose();return out;
 });
 for(const r of rows){assert.equal(r.drawings,104);assert.deepEqual(r.ev,[["shake",887],["sounds",902],["end-shake",904],["shine",906],["end-wankai",922],["curse-idle",1]]);assert.equal(r.sources.length,2);assert.equal(r.sources[0],31104);}
 console.log(JSON.stringify(rows));
}finally{await b.close();}
