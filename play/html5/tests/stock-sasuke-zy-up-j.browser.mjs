import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(base.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-zy.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./original-stock-sasuke-zy.mjs"),J=await import("./stock-sasuke-zy-up-j.mjs"),K=await import("./stock-sasuke-zy-first-j.mjs"),pack=await M.loadOriginalSasukeZyUpJ(),chain=await M.loadOriginalSasukeZyChain();
  if(!M.isOriginalSasukeZyUpJ(pack)||!chain)throw Error("signed #966 up J source");
  const c=new OffscreenCanvas(600,350),ctx=c.getContext("2d",{willReadFrequently:true}),rows=[];
  for(const d of [-1,1]){
   const a={id:"sasuke_zy",actorSymbol:966,active:"move",pose:"idle",frame:1,actionState:0,alive:true,grounded:true,x:300,y:300,vecX:0,vecY:0,facing:d},input={up:true,attack:true};
   for(const bad of [{...a,actorSymbol:548},{...a,actorSymbol:602},{...a,active:"guard",actionState:20},{...a,grounded:false}])if(J.enterSasukeZyUpJ(pack,bad,input))throw Error("wrong native state");
   if(J.enterSasukeZyUpJ(chain,a,input)||J.enterSasukeZyUpJ(pack,a,{attack:true})||J.enterSasukeZyUpJ(pack,a,{...input,down:true}))throw Error("wrong pack/input");
   const walk=J.enterSasukeZyUpJ(pack,{...a,pose:"walk",frame:10,vecX:10*d},input);if(walk?.from!=="walk")throw Error("native moving grant");
   let j=K.enterSasukeZyFirstJ(a,{attack:true},{alive:true,grounded:true});
   while(j.frame!==181)j=K.stepSasukeZyFirstJ(j,{animation:true,input:{attack:true},chainPack:chain});
   for(const f of [192,193,200,201]){
    while(j.frame!==f)j=K.stepSasukeZyFirstJ(j,{animation:true,chainPack:chain});
    const src={...a,...j,active:"candidate-j",candidateJ:j},allow=[193,200].includes(f);
    if(Boolean(J.enterSasukeZyUpJ(pack,src,input))!==allow||J.enterSasukeZyUpJ(pack,{...src,candidateJ:{...j}},input))throw Error("J3 grant border");
   }
   let s=J.enterSasukeZyUpJ(pack,a,input),cues=[],marks=[],grants=[],steel=[],qi=0,paint=0;
   while(s.pose!=="idle"){
    if(s.actionState!==(s.frame>=239?40:11))throw Error("native doSkill/endAct state");
    ctx.clearRect(0,0,600,350);if(!pack.draw(ctx,s.frame,300,300,d)||!ctx.getImageData(0,0,600,350).data.some((v,i)=>i%4===3&&v>0))throw Error("source frame");paint++;
    if(s.steelBody)steel.push(s.frame);
    if(J.readSasukeZyUpJHitVO(pack,s)){marks.push(s.frame);const h=J.readSasukeZyUpJHitVO(pack,s);if(h.power!==100||h.hitType!==9||h.hity!==-5||h.hurtType!==1||J.readSasukeZyUpJHitVO(pack,{...s}))throw Error("true Type9");}
    if(J.sasukeZyUpJGrant(pack,s,"up-u"))grants.push(s.frame);
    if(J.stepSasukeZyUpJ(pack,s,{worldRan:false,animation:true})!==s)throw Error("pause advanced");
    s=J.stepSasukeZyUpJ(pack,s,{animation:true});qi+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);
   }
   rows.push({d,paint,marks,grants,steel,qi,cues,delta:s.x-a.x});
  }
  const audio=[];let gain=0;for(const f of [213,217,221]){
   const a=pack.sound(f),c=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),n=c.createBufferSource();n.buffer=a;n.connect(c.destination);n.start();const pcm=await c.startRendering();
   audio.push([f,pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]);
   if(f===213){const l=pcm.getChannelData(0),r=pcm.getChannelData(1),i=l.findIndex(v=>Math.abs(v)>.005);gain=r[i]/l[i];}
  }
  pack.dispose();chain.dispose();return {rows,audio,gain};
 });
 assert(out.rows.every(x=>x.paint===37&&x.qi===10&&x.marks.join()==="221,222,223"&&x.grants.join()==="230,231,232,233,234,235,236,237,238"&&x.steel.join()==="213,214,215,216,217,218,219"&&x.cues.join()==="213,217,221"&&x.delta===0));
 assert.deepEqual(out.audio,[[213,17792,22050,2,true],[217,20700,44100,2,true],[221,17792,22050,1,true]]);assert(Math.abs(out.gain-0x426a/0x439f)<1e-6);
 for(const path of ["**/stock-sasuke-zy-upj/manifest.json","**/stock-sasuke-zy-upj/actor.png","**/stock-sasuke-zy-upj/sound-673.wav","**/stock-sasuke-down-j/sound-115.wav","**/stock-sasuke-zy-motion/sound-684.wav"]){
  await p.route(path,r=>r.abort());assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-zy.mjs")).loadOriginalSasukeZyUpJ())));await p.unroute(path);
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
