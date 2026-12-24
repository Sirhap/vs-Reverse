import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-footsteps.mjs",url).href);
 const summary=await p.evaluate(async()=>{
  const {loadOriginalStockFootsteps:load,isOriginalStockFootsteps:verified,createArcadeFootstepVoice:voice}=await import("./original-stock-footsteps.mjs");
  const pack=await load();if(!verified(pack)||verified({...pack}))throw Error("missing genuine step pool");
  const decode=new OfflineAudioContext(2,1,44100),reference=await Promise.all([1,2,3].map(async i=>decode.decodeAudioData(await(await fetch("../assets/footsteps/step"+i+".mp3")).arrayBuffer())));
  const playback=new OfflineAudioContext(2,22050,44100),buffers=[],start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){if(this.context===playback)buffers.push(this.buffer);return start.apply(this,args);};
  const tape=[0,1/3,2/3,.999,.314159,0,1/3,2/3,.999,.314159],witness=[];let used=0,gain=.7;
  const v=voice({pack,context:playback,getSfxGain:()=>gain,random:()=>tape[used++]});
  const op=(id,frame,seat,world,animation=true,footstepFrame=frame)=>v.step({id,pose:"walk",frame,footstepFrame},{seat,world,animation});
  for(const row of [["sakura",14,2,1,false],["sasuke",17,2,2],["ichigo",12,2,3],["sakura",14,2,4,true,null]])if(op(...row)!==null)throw Error("wrong/cold event played");
  witness.push(op("ichigo",12,1,10),op("sakura",14,2,10));
  if(op("sakura",14,2,10)||op("ichigo",12,1,9))throw Error("published twice");
  witness.push(op("sasuke",20,2,13));
  gain=0;witness.push(op("ichigo",20,1,20));
  if(used!==4||tape[used]!==.314159)throw Error("shared RNG order diverged");
  // Later stages use the same authored step frame table, original PCM and shared RNG.
  if(op("gaara",14,2,21)||op("naruto_xianren",20,2,22)||op("naruto",14,2,23))throw Error("unsupported source step");
  witness.push(op("gaara",12,2,24),op("temari",14,2,25),op("juggo",15,2,26),op("itachi",20,2,27),op("naruto_xianren",22,2,28));
  if(used!==9||tape[used]!==.314159)throw Error("late-stage shared RNG diverged");
  let all=0;for(const [i,ref] of [0,1,2,2,0,0,1,2,2].entries()){
   const actual=buffers[i],expected=reference[ref];if(actual.numberOfChannels!==2||actual.length!==expected.length||actual.sampleRate!==44100)throw Error("wrong format");
   for(let j=0;j<2;j++){const a=actual.getChannelData(j),r=expected.getChannelData(j);for(let k=0;k<a.length;k++){if(!Object.is(a[k],r[k]))throw Error("native PCM mismatch");all++;}}
  }
  const output=await playback.startRendering();if(!output.getChannelData(0).some(x=>Math.abs(x)>.01))throw Error("no original sample reached output");
  v.dispose();pack.dispose();if(verified(pack)||op("sakura",22,2,64))throw Error("disposed triggered a draw");
  return {ids:witness.map(w=>w.id),used,frames:reference.map(r=>r.length),all};
 });
 assert.deepEqual(summary.ids,["step1","step2","step3","step3","step1","step1","step2","step3","step3"]);assert.deepEqual(summary.frames,[16128,13824,13824]);
 await p.route("**/assets/footsteps/step3.mp3",r=>r.abort());assert.equal(await p.evaluate(async()=>!!await(await import("./original-stock-footsteps.mjs")).loadOriginalStockFootsteps()),false);
 console.log(JSON.stringify(summary));
}finally{await b.close();}
