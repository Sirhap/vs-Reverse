import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});
 await p.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL("core/original-stock-mayuri.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-mayuri.mjs"),J=await import("./stock-mayuri-first-j.mjs"),pack=await M.loadOriginalMayuriDownJ(),secondPack=await M.loadOriginalMayuriSecondJ();
  if(!M.isOriginalMayuriDownJ(pack)||M.isOriginalMayuriDownJ({...pack}))throw Error("identity");
  const c=new OffscreenCanvas(240,220),ctx=c.getContext("2d"),frames=[],hashes=new Set(),cues={};
  for(const face of [-1,1]){
   const hits=[];
   for(let f=233;f<263;f++){
    if(!pack.bodyArea(f,120,160,face))throw Error("body missing "+f);
    const rect=pack.attackArea(f,120,160,face),id=pack.attackId(f);
    if(Boolean(rect)!==Boolean(id))throw Error("marker mismatch "+f);
    if(rect)hits.push([f,id,rect]);
    if(pack.soundCues(f).length)cues[f]=pack.soundCues(f);
    ctx.clearRect(0,0,240,220);
    if(!pack.draw(ctx,f,120,160,face))throw Error("paint "+f);
    const pixels=ctx.getImageData(0,0,240,220).data;
    if(!pixels.some((v,i)=>i%4===3&&v))throw Error("blank "+f);
    hashes.add(pixels.reduce((a,v)=>(Math.imul(a,65599)+v)>>>0,0));
   }
   frames.push(hits);
  }
  const audio=[];
  for(const id of [90,93]){
   const pcm=pack.sound(id),ac=new OfflineAudioContext(pcm.numberOfChannels,pcm.length,pcm.sampleRate),src=ac.createBufferSource();
   src.buffer=pcm;src.connect(ac.destination);src.start();
   const rendered=await ac.startRendering();
   audio.push([id,rendered.length,rendered.sampleRate,rendered.numberOfChannels,...Array.from({length:rendered.numberOfChannels},(_,ch)=>rendered.getChannelData(ch).some(v=>v!==0))]);
  }
  const clocks=[];
  for(const facing of [-1,1]){
   const a={id:"mayuri",actorSymbol:474,pose:"idle",frame:1,x:120,y:160,vecX:0,vecY:0,facing},options={alive:true,grounded:true,downPack:pack};
   const args={animation:true,chainPack:secondPack,downPack:pack},step=(s,o)=>J.stepMayuriFirstJ(s,{...args,...o});
   const down={attack:true,down:true};
   let s=J.enterMayuriFirstJ(a,down,options);
   if(!s||s.frame!==233||s.actionState!==11)throw Error("entry");
   const rows=[];
   while(s.pose!=="idle"){
    const h=J.readMayuriDownJHitVO(pack,s);
    rows.push([s.frame,s.vecX,s.actionState,s.soundFrame,s.qiDelta,h?.id??null,h?.power??null,h?.hitx??null]);
    s=step(s);
   }
   let first=J.enterMayuriFirstJ(a,{attack:true},options);
   while(first.frame<150)first=step(first);
   const early=step(first,{input:down});if(early.frame!==151||early.actionLabel!=="砍1")throw Error("early cancel");
   if(step(early,{worldRan:false,input:down})!==early)throw Error("frozen cancel");
   let v=step(early,{input:down});
   if(v.actionLabel!=="砍技1"||v.frame!==234||v.qiDelta!==10)throw Error("source derive");
   while(v.frame<252)v=step(v);
   const before=step(v,{input:{attack:true}});
   if(before.frame!==253||before.actionLabel!=="砍技1")throw Error("regrant early");
   const second=step(before,{input:{attack:true}});
   if(second.actionLabel!=="砍2"||second.frame!==167)throw Error("F253 regrant");
   while(v.frame<259)v=step(v);
   if(step(v,{input:{attack:true}}).actionLabel!=="砍技1")throw Error("late regrant");
   if(J.enterMayuriFirstJ(a,down,{...options,downPack:{...pack}})||J.enterMayuriFirstJ(a,{...down,up:true},options))throw Error("false admission");
   clocks.push({facing,rows,end:s.frame});
  }
  secondPack.dispose();
  const outside=[pack.attackArea(232,120,160,1),pack.attackId(263),pack.sound(236),...pack.soundCues(237)];
  pack.dispose();
  return {frames,hashes:hashes.size,cues,audio,clocks,outside,closed:!M.isOriginalMayuriDownJ(pack)};
 });
 for(const hits of result.frames)assert.deepEqual(hits.map(([f,id])=>[f,id]),[[242,"kj1"],[243,"kj1"],[244,"kj1"],[247,"kj12"],[248,"kj12"],[249,"kj12"]]);
 for(let i=0;i<6;i++){
  const left=result.frames[0][i][2],right=result.frames[1][i][2];
  assert(Math.abs(left.x+left.width+right.x-240)<.000001);
  assert(Math.abs(left.width-right.width)<.000001);
  assert.equal(left.y,right.y);
 }
 assert.deepEqual(result.cues,{236:[90],238:[93]});
 assert.deepEqual(result.audio,[[90,2795,11025,1,true],[93,40320,44100,2,true,true]]);
 assert(result.hashes>=12&&result.closed);
 for(const {rows,end} of result.clocks){
  assert.deepEqual(rows.map(r=>r[0]),Array.from({length:30},(_,i)=>233+i));
  assert(rows.every(r=>r[1]===0));assert.equal(end,1);
  assert.deepEqual(rows.filter(r=>r[3]!=null).map(r=>r[3]),[236,238]);
  assert.deepEqual(rows.filter(r=>r[4]).map(r=>[r[0],r[4]]),[[234,10]]);
  assert.deepEqual(rows.filter(r=>r[5]).map(r=>[r[0],...r.slice(5)]),[[242,"kj1",30,3],[243,"kj1",30,3],[244,"kj1",30,3],[247,"kj12",30,-10],[248,"kj12",30,-10],[249,"kj12",30,-10]]);
  assert.equal(rows.find(r=>r[0]===250)[2],40);
 }
 assert.deepEqual(result.outside,[null,null,null]);
 console.log(JSON.stringify(result));
 for(const file of ["manifest.json","actor.png","sound-90.wav","sound-93.wav"]){
  const pattern="**/stock-mayuri-down-j/"+file;
  await p.route(pattern,r=>r.abort());
  const rejected=await p.evaluate(async()=>!(await (await import("./original-stock-mayuri.mjs")).loadOriginalMayuriDownJ()));
  assert(rejected,file);await p.unroute(pattern);
 }
}finally{await browser.close();}
