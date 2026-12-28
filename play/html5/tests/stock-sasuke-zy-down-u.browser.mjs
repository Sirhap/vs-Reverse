import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(base.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-zy.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./original-stock-sasuke-zy.mjs"),J=await import("./stock-sasuke-zy-down-u.mjs"),K=await import("./stock-sasuke-zy-first-j.mjs"),pack=await M.loadOriginalSasukeZyDownU(),wrong=await M.loadOriginalSasukeZyUpJ();
  if(!M.isOriginalSasukeZyDownU(pack)||!wrong)throw Error("signed #966 down U source");
  const c=new OffscreenCanvas(600,350),ctx=c.getContext("2d",{willReadFrequently:true}),rows=[];
  for(const d of [-1,1]){
   const a={id:"sasuke_zy",actorSymbol:966,active:"move",pose:"idle",frame:1,actionState:0,alive:true,grounded:true,x:300,y:300,vecX:0,vecY:0,facing:d},input={down:true,skill:true};
   for(const bad of [{...a,actorSymbol:548},{...a,actorSymbol:602},{...a,active:"guard",actionState:20},{...a,grounded:false},{...a,pose:"walk",frame:10,vecX:10*d}])if(J.enterSasukeZyDownU(pack,bad,input))throw Error("wrong native state");
   if(J.enterSasukeZyDownU(wrong,a,input)||J.enterSasukeZyDownU(pack,a,{skill:true})||J.enterSasukeZyDownU(pack,a,{...input,up:true}))throw Error("wrong pack/input");
   let s=J.enterSasukeZyDownU(pack,a,input),cues=[],marks=[],grants=[],qi=0,paint=0;
   while(s.pose!=="idle"){
    if(s.actionState!==(s.frame>=384?40:11))throw Error("native doSkill/endAct state");
    ctx.clearRect(0,0,600,350);if(!pack.draw(ctx,s.frame,300,300,d)||!ctx.getImageData(0,0,600,350).data.some((v,i)=>i%4===3&&v>0))throw Error("source frame");paint++;
    if(J.readSasukeZyDownUHitVO(pack,s)){marks.push(s.frame);const h=J.readSasukeZyDownUHitVO(pack,s);if(h.power!==160||h.hitType!==9||h.hity!==-5||h.hurtType!==1||h.isBreakDef!==true||J.readSasukeZyDownUHitVO(pack,{...s}))throw Error("true Type9 break");}
    if(J.sasukeZyDownUGrant(pack,s,"j1"))grants.push(s.frame);
    if([374,375,383,384].includes(s.frame)){
     const actor={...a,...s,active:"zy-down-u",zyDownU:s},valid=[375,383].includes(s.frame),next=K.enterSasukeZyFirstJ(actor,{attack:true},{alive:true,grounded:true,downUPack:pack,fromDownU:s});
     if(Boolean(next)!==valid||next&&next.frame!==132||K.enterSasukeZyFirstJ({...actor,zyDownU:{...s}},{attack:true},{alive:true,grounded:true,downUPack:pack,fromDownU:{...s}}))throw Error("exact down U to J1 grant");
    }
    if(J.stepSasukeZyDownU(pack,s,{worldRan:false,animation:true})!==s)throw Error("pause advanced");
    s=J.stepSasukeZyDownU(pack,s,{animation:true});qi+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);
   }
   rows.push({d,paint,marks,grants,qi,cues,delta:s.x-a.x});
  }
  const audio=[];for(const f of [358,366])for(const a of pack.sounds(f)){
   const c=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),n=c.createBufferSource();n.buffer=a;n.connect(c.destination);n.start();const pcm=await c.startRendering();
   audio.push([f,pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]);
  }
  const mix=new OfflineAudioContext(2,40000,44100);for(const a of pack.sounds(366)){const n=mix.createBufferSource();n.buffer=a;n.connect(mix.destination);n.start(0);}
  const pcm=await mix.startRendering();if(!pcm.getChannelData(0).some(v=>Math.abs(v)>.005))throw Error("simultaneous F366 missing");
  pack.dispose();wrong.dispose();return {rows,audio};
 });
 assert(out.rows.every(x=>x.paint===37&&x.qi===10&&x.marks.join()==="371,372,373,374"&&x.grants.join()==="375,376,377,378,379,380,381,382,383"&&x.cues.join()==="358,366"&&x.delta===0));
 assert.deepEqual(out.audio,[[358,17792,22050,2,true],[366,13759,11025,1,true],[366,17792,22050,1,true]]);
 for(const path of ["**/stock-sasuke-zy-downu/manifest.json","**/stock-sasuke-zy-downu/actor.png","**/stock-sasuke-zy-upj/sound-673.wav","**/stock-sasuke-up-bisha/sound-312.wav","**/stock-sasuke-zy-motion/sound-684.wav"]){
  await p.route(path,r=>r.abort());assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-zy.mjs")).loadOriginalSasukeZyDownU())));await p.unroute(path);
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
