import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(base.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-zy.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./original-stock-sasuke-zy.mjs"),J=await import("./stock-sasuke-zy-down-j.mjs"),K=await import("./stock-sasuke-zy-first-j.mjs"),pack=await M.loadOriginalSasukeZyDownJ(),first=await M.loadOriginalSasukeZyFirstJ();
  if(!M.isOriginalSasukeZyDownJ(pack)||!first)throw Error("signed #966 down J source");
  const c=new OffscreenCanvas(500,250),ctx=c.getContext("2d",{willReadFrequently:true}),rows=[];
  for(const d of [-1,1]){
   const a={id:"sasuke_zy",actorSymbol:966,active:"move",pose:"idle",frame:1,actionState:0,alive:true,grounded:true,x:250,y:200,vecX:0,vecY:0,facing:d};
   const input={down:true,attack:true};
   for(const bad of [{...a,actorSymbol:548},{...a,actorSymbol:602},{...a,pose:"walk",frame:10,vecX:10*d},{...a,active:"guard",actionState:20},{...a,grounded:false}]){
    if(J.enterSasukeZyDownJ(pack,bad,input))throw Error("bad ordinary state entered S+J");
   }
   if(J.enterSasukeZyDownJ(first,a,input)||J.enterSasukeZyDownJ(pack,a,{attack:true})||J.enterSasukeZyDownJ(pack,a,{...input,up:true}))throw Error("wrong pack/keys");
   let s=J.enterSasukeZyDownJ(pack,a,input),cues=[],marks=[],grants=[],qi=0,paint=0;
   while(s.pose!=="idle"){
    if(s.actionState!==(s.frame>=271?40:11))throw Error("native doSkill/endAct state");
    ctx.clearRect(0,0,500,250);if(!pack.draw(ctx,s.frame,250,200,d)||!ctx.getImageData(0,0,500,250).data.some((v,i)=>i%4===3&&v>0))throw Error("ordinary source frame");paint++;
    if(J.readSasukeZyDownJHitVO(pack,s)){marks.push(s.frame);const h=J.readSasukeZyDownJHitVO(pack,s);if(h.power!==80||h.hitx!==-10||h.hitType!==5||h.hurtType!==0||J.readSasukeZyDownJHitVO(pack,{...s}))throw Error("Type5 ordinary pull sign");}
    if(J.sasukeZyDownJGrant(pack,s,"j1"))grants.push(s.frame);
    if([265,266,270,271].includes(s.frame)){
     const actor={...a,...s,active:"zy-down-j",zyDownJ:s},valid=[266,270].includes(s.frame);
     const next=K.enterSasukeZyFirstJ(actor,{attack:true},{alive:true,grounded:true,downPack:pack,fromDownJ:s});
     if(Boolean(next)!==valid||next&&next.frame!==132||K.enterSasukeZyFirstJ({...actor,zyDownJ:{...s}},{attack:true},{alive:true,grounded:true,downPack:pack,fromDownJ:{...s}}))throw Error("exact native down-J to J1 grant");
    }
    const old=s;if(J.stepSasukeZyDownJ(pack,s,{worldRan:false,animation:true})!==s)throw Error("pause advanced");s=J.stepSasukeZyDownJ(pack,s,{animation:true});qi+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);
    if(s.frame===256&&(s.vecX!==-6*d||s.shine!==16777215))throw Error("native backward movement and white shine");
   }
   rows.push({d,paint,marks,grants,qi,cues,delta:s.x-a.x});
  }
  const audio=[];for(const f of [253,256]){const a=pack.sound(f),c=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),n=c.createBufferSource();n.buffer=a;n.connect(c.destination);n.start();const pcm=await c.startRendering();audio.push([f,pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]);}
  pack.dispose();first.dispose();return {rows,audio};
 });
 assert.deepEqual(out.rows.map(x=>x.delta),[10.5,-10.5]);assert(out.rows.every(x=>x.paint===25&&x.qi===10&&x.marks.join()==="256,257,258"&&x.grants.join()==="266,267,268,269,270"&&x.cues.join()==="253,256"));
 assert.deepEqual(out.audio,[[253,23040,44100,2,true],[256,21376,22050,1,true]]);
 for(const path of ["**/stock-sasuke-zy-downj/manifest.json","**/stock-sasuke-zy-downj/actor.png","**/stock-sasuke-up-j/sound-115.wav","**/stock-sasuke-zy-downj/sound-588.wav"]){
  await p.route(path,r=>r.abort());assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-zy.mjs")).loadOriginalSasukeZyDownJ())));await p.unroute(path);
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
