import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),url=new URL(process.env.BVN_PREVIEW_URL);
 await p.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),d=await D.loadOriginalArcadeCandidateDash({id:"madara"});
  if(!D.isOriginalArcadeCandidateDash(d,"madara")||D.isOriginalArcadeCandidateDash({...d},"madara"))throw Error("signed source pack");
  const ctx=new OffscreenCanvas(200,180).getContext("2d",{willReadFrequently:true}),rows=[];
  const paint=(f,face=1,shadow=false)=>{
   ctx.clearRect(0,0,200,180);const a={frame:f,x:100,y:130,facing:face};
   const ok=d.draw(ctx,a,shadow),data=ctx.getImageData(0,0,200,180).data;let ink=0;for(let i=3;i<data.length;i+=4)if(data[i])ink++;
   return {frame:f,ok,ink,body:d.body(a)};
  };
  for(let f=27;f<36;f++){const a=paint(f),b=paint(f,-1);rows.push({...a,mirror:b.body,mirrorInk:b.ink});}
  const buf=d.audio,off=new OfflineAudioContext(buf.numberOfChannels,buf.length,buf.sampleRate),n=off.createBufferSource();
  n.buffer=buf;n.connect(off.destination);n.start();const pcm=await off.startRendering();
  const report={timing:[d.first,d.launch,d.brake,d.idle],offset:d.offset,rows,shadow:paint(27,1,true),dust:!!d.dust(1)?.cell,
    sound:[pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  d.dispose();return {...report,retired:!D.isOriginalArcadeCandidateDash(d)&&!paint(27).ok&&!paint(27).body};
 });
 assert.deepEqual(r.timing,[27,29,32,36]);assert.equal(r.offset,null);assert(r.dust&&r.retired);assert.deepEqual(r.sound,[17952,22050,true]);
 assert(r.rows.every(v=>v.ok&&v.body&&Math.abs(v.body.x+v.mirror.x+v.body.width-200)<1e-7));
 assert.deepEqual(r.rows.filter(v=>!v.ink).map(v=>v.frame),[29,30,31]);assert.deepEqual(r.rows.filter(v=>!v.mirrorInk).map(v=>v.frame),[29,30,31]);
 assert(!r.shadow.ok&&!r.shadow.ink);
 for(const file of ["stock-madara-dash/manifest.json","stock-madara-dash/actor.png","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+file;await p.route(match,q=>q.abort());
  assert(await p.evaluate(async()=>!(await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"madara"}))));await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
