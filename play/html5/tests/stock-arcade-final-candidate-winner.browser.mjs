import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-round-actors.mjs",url).href);
 const out=await p.evaluate(async(includeMadara)=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createCandidateRoundWinner:begin,advanceCandidateRoundWinner:step,drawCandidateRoundActor:paint}=await import("./stock-arcade-candidate-round-actors.mjs");
  const defs={pain:[1323,1345,1323,1151,1188],konan:[1117,1186,1120,946,983],madara:[1114,1148,1116,935,972]},out={};
  for(const id of includeMadara?["pain","konan","madara"]:["pain","konan"]){
   const e=await loadOriginalArcadeSecondFighter({id,seat:2});if(!e||begin({...e}))throw Error("must use exact role media");
   const [first,last,cue,hurt,down]=defs[id],canvas=new OffscreenCanvas(200,160),ctx=canvas.getContext("2d");
   const events=[],frames=[],children=[],pixelHashes=new Set();let s=begin(e);
   for(let i=0;i<last-first+20;i++){
    if(s.sound)events.push([s.frame,s.sound.length]);
    frames.push(s.frame);if(s.frame===last)children.push(s.child);
    ctx.clearRect(0,0,200,160);
    if(!paint(e,ctx,{id,timeline:"victory",visualFrame:s.frame,childFrame:s.child,x:100,y:120,facing:1}))throw Error("signed candidate win art");
    const a=ctx.getImageData(0,0,200,160).data;
    if(!a.some((v,i)=>i%4===3&&v))throw Error("missing candidate pixels");
    if(s.frame===last){let hash=0;for(let i=0;i<a.length;i++)hash=(hash*31+a[i])|0;pixelHashes.add(hash);}
    s=step(e,s,true);
   }
   if(events.length!==1||events[0][0]!==cue)throw Error("source win cue missed/repeated "+JSON.stringify(events));
   for(const [timeline,visualFrame] of [["hurt",hurt],["ko-actor",down]]){ctx.clearRect(0,0,200,160);if(!paint(e,ctx,{id,timeline,visualFrame,x:100,y:120,facing:-1}))throw Error("original KO pose");}
   out[id]={first:frames[0],last:frames.at(-1),events,children:[...new Set(children)],distinctStopPixels:pixelHashes.size};e.dispose();
  }return out;
 },process.env.BVN_MADARA_TEST==="1");
 assert.deepEqual([out.pain.first,out.pain.last,out.pain.events[0][0],out.pain.distinctStopPixels],[1323,1345,1323,1]);
 assert.deepEqual([out.konan.first,out.konan.last,out.konan.events[0][0],out.konan.distinctStopPixels],[1117,1186,1120,1]);
 if(out.madara){assert.deepEqual([out.madara.first,out.madara.last,out.madara.events[0][0]],[1114,1148,1116]);assert.equal(out.madara.children.length,15);assert(out.madara.distinctStopPixels>2);}
 console.log(JSON.stringify(out));
}finally{await b.close();}
