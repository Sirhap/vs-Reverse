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
  const M=await import("./original-stock-mayuri.mjs"),J=await import("./stock-mayuri-first-j.mjs");
  const pack=await M.loadOriginalMayuriSecondJ();
  if(!M.isOriginalMayuriSecondJ(pack)||M.isOriginalMayuriSecondJ({...pack}))throw Error("identity");
  const c=new OffscreenCanvas(200,180),ctx=c.getContext("2d"),frames=[],hashes=new Set();
  for(const face of [-1,1]){
   const hits=[];
   for(let f=166;f<182;f++){
    if(!pack.bodyArea(f,100,140,face))throw Error("body missing "+f);
    const rect=pack.attackArea(f,100,140,face);
    if(rect)hits.push([f,rect]);
    ctx.clearRect(0,0,200,180);
    if(!pack.draw(ctx,f,100,140,face))throw Error("paint "+f);
    const pixels=ctx.getImageData(0,0,200,180).data;
    if(!pixels.some((v,i)=>i%4===3&&v))throw Error("blank "+f);
    hashes.add(pixels.reduce((a,v)=>(Math.imul(a,65599)+v)>>>0,0));
   }
   frames.push(hits);
  }
  const pcm=pack.sound(169),ac=new OfflineAudioContext(2,pcm.length,pcm.sampleRate),src=ac.createBufferSource();
  src.buffer=pcm;src.connect(ac.destination);src.start();
  const rendered=await ac.startRendering();
  const audio=[rendered.length,rendered.sampleRate,rendered.numberOfChannels, ...[0,1].map(ch=>rendered.getChannelData(ch).some(v=>v!==0))];
  const clocks=[];
  for(const facing of [-1,1]){
   const first=J.enterMayuriFirstJ({id:"mayuri",actorSymbol:474,pose:"idle",frame:1,x:100,y:140,vecX:0,vecY:0,facing},{attack:true},{alive:true,grounded:true});
   let j=first;while(j.frame<151)j=J.stepMayuriFirstJ(j,{animation:true,chainPack:pack});
   const hold=J.stepMayuriFirstJ(j,{worldRan:false,animation:true,input:{attack:true},chainPack:pack});
   if(hold!==j)throw Error("frozen grant");
   let second=J.stepMayuriFirstJ(j,{animation:true,input:{attack:true},chainPack:pack});
   const rows=[];
   while(second.pose!=="idle"){
    rows.push([second.frame,second.vecX,second.dampingX,second.actionState,second.soundFrame,J.readMayuriSecondJHitVO(pack,second)?.power]);
    second=J.stepMayuriFirstJ(second,{animation:true,chainPack:pack});
   }
   clocks.push({facing,rows,end:second.frame});
  }
  const outside=[pack.attackArea(165,100,140,1),pack.attackArea(182,100,140,1),pack.sound(168),pack.sound(170)];
  pack.dispose();
  return {frames,hashes:hashes.size,audio,clocks,outside,closed:!M.isOriginalMayuriSecondJ(pack)};
 });
 for(const hits of result.frames)assert.deepEqual(hits.map(([f])=>f),[169,170,171]);
 const left=result.frames[0][0][1],right=result.frames[1][0][1];
 assert(Math.abs(left.x+left.width+right.x-200)<.000001);
 assert(Math.abs(left.width-right.width)<.000001);
 assert.equal(left.y,right.y);
 assert.deepEqual(result.audio,[4130,11025,2,true,true]);
 assert(result.hashes>=6&&result.closed);
 for(const {facing,rows,end} of result.clocks){
  assert.deepEqual(rows.map(r=>r[0]),Array.from({length:15},(_,i)=>167+i));
  assert.deepEqual(rows.find(r=>r[0]===169),[169,12*facing,2.4,10,169,60]);
  assert.equal(rows.find(r=>r[0]===177)[3],40);
  assert.equal(end,1);
 }
 assert.deepEqual(result.outside,[null,null,null,null]);
 console.log(JSON.stringify(result));
 for(const file of ["manifest.json","actor.png","sound-65.wav"]){
  const pattern="**/stock-mayuri-j2/"+file;
  await p.route(pattern,r=>r.abort());
  const rejected=await p.evaluate(async()=>!(await (await import("./original-stock-mayuri.mjs")).loadOriginalMayuriSecondJ()));
  assert(rejected,file);await p.unroute(pattern);
 }
}finally{await browser.close();}
