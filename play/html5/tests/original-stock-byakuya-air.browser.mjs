// Signed F2 #640. Actual paint of the actor and the two distinct original
// 六杖光牢 children in their own source coordinate space, without a combat host.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[];await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));await p.goto(new URL("core/original-stock-byakuya.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./original-stock-byakuya.mjs"),[pack,ground]=await Promise.all([M.loadOriginalByakuyaAir(),M.loadOriginalByakuyaGroundU()]);if(!M.isOriginalByakuyaAir(pack)||M.isOriginalByakuyaAir(ground)||M.isOriginalByakuyaAir({...pack}))throw Error("original air ownership");
  const {ground:role}=await import("./stock-training-byakuya.mjs");
  const motion=await M.loadOriginalByakuyaMotion(),actor={id:"byakuya",actorSymbol:640,slot:"p2"};
  const enabled=(a=actor,mode=40,movement=motion,byakuyaAir=pack)=>
   role.movementOptions({movement,byakuyaAir},a,{mode})?.roleAirJump;
  if(!enabled()||enabled({...actor,slot:"p1"})||enabled({...actor,actorSymbol:1054})||
   enabled({...actor,id:"byakuya_wanjie"})||enabled(actor,22)||enabled(actor,40,{...motion})||
   enabled(actor,40,motion,{...pack}))throw Error("ordinary double jump ownership");
  motion.dispose();if(enabled())throw Error("retired movement grant");
  const ctx=new OffscreenCanvas(400,340).getContext("2d",{willReadFrequently:true}),visible=()=>ctx.getImageData(0,0,400,340).data.some((v,i)=>i%4===3&&v),clear=()=>ctx.clearRect(0,0,400,340);
  const root=[],child=[],mounts=[],markers=[],pcm=[];const fs=[...Array.from({length:15},(_,i)=>85+i),...Array.from({length:29},(_,i)=>101+i)];
  for(const face of [-1,1])for(const f of fs){
   clear();if(!(pack.draw(ctx,f,200,180,face)&&visible()&&pack.bodyArea(f,200,180,face))||pack.attackArea(f,0,0,1))throw Error("actor "+f);
   root.push(f);const mount=pack.mount(f);if(face===1&&mount)mounts.push([f,mount.symbol,...mount.matrix]);
  }
  for(const sym of [63,104])for(const face of [-1,1])for(let f=1;f<=(sym===63?12:15);f++){
   clear();const drew=pack.drawChildLocal(ctx,sym,f,200,180,face);
   if(visible()!==drew||drew!==(sym!==104||f!==15))throw Error("child "+sym+":"+f);
   if(drew)child.push([sym,face,f]);const rect=pack.childArea(sym,f,200,180,face),label=pack.childLabel(sym,f);if(!!rect!==!!label)throw Error("raw marker");if(rect)markers.push([sym,face,f,label,rect]);
  }
  for(const f of fs){const audio=pack.sound(f);if(!audio)continue;const q=new OfflineAudioContext(1,audio.length,audio.sampleRate),n=q.createBufferSource();n.buffer=audio;n.connect(q.destination);n.start();
   const raw=(await q.startRendering()).getChannelData(0);if(!raw.some(v=>Math.abs(v)>.015))throw Error("silent");if(f===88){const old=ground.sound(296).getChannelData(0);if(raw.length!==old.length||!raw.every((v,i)=>v===old[i]))throw Error("wrong #54");}pcm.push([f,raw.length,audio.sampleRate,audio.numberOfChannels]);}
  for(const f of [84,100,130])if(pack.draw(ctx,f,0,0,1)||pack.mount(f)||pack.bodyArea(f,0,0,1))throw Error("outside signed roots");
  if(pack.drawChildLocal(ctx,63,13,0,0,1)||pack.childArea(640,4,0,0,1))throw Error("cross child");
  pack.dispose();ground.dispose();if(M.isOriginalByakuyaAir(pack)||pack.drawChildLocal(ctx,104,2,0,0,1)||pack.sound(110)||pack.mount(90))throw Error("disposed");
  return {root:root.length,child:child.length,mounts,markers,pcm};
 });
 assert.equal(r.root,88);assert.equal(r.child,52);
 assert.deepEqual(r.mounts,[[90,91,92],[110,111,112]].flatMap((fs,i)=>fs.map(f=>[f,...(i?[104,89468,0,0,116084,-476,313]:[63,65536,0,0,65536,1156,917])])));
 assert.equal(r.markers.length,8);for(const [sym,face,f,label,q] of r.markers){const isJ=sym===63;assert(isJ?[4,5].includes(f):sym===104&&[9,10].includes(f));assert.equal(label,isJ?"tkatm":"tzatm");const w=1319/20,h=810/20,tx=(isJ?-659:-724)/20,ty=(isJ?-425:-756)/20;assert([q.width-w,q.height-h,q.x-(200+face*tx-(face<0?w:0)),q.y-(180+ty)].every(v=>Math.abs(v)<1e-8));}
 assert.deepEqual(r.pcm,[[88,12691,22050,1],[110,22148,22050,1]]);
 for(const file of ["air/manifest.json","air/actor.png","air/sound-105.wav","ground-u/sound-54.wav"]){const pat="**/stock-byakuya-"+file;let n=0;await p.route(pat,r=>{n++;return r.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-byakuya.mjs")).loadOriginalByakuyaAir())));assert(n>0);await p.unroute(pat);}
 assert.deepEqual(external,[]);console.log(JSON.stringify({source125:true,actor:r.root,children:r.child,marks:r.markers.length,mounts:r.mounts.length,pcm:r.pcm,cold:4}));
}finally{await b.close();}
