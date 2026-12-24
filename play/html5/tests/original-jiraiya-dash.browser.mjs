import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/original-arcade-candidate-dash.mjs",process.env.BVN_PREVIEW_URL).href);
 const report=await p.evaluate(async()=>{
  const m=await import("./original-arcade-candidate-dash.mjs"),d=await m.loadOriginalArcadeCandidateDash({id:"jiraiya"});
  if(!m.isOriginalArcadeCandidateDash(d,"jiraiya")||m.isOriginalArcadeCandidateDash({...d},"jiraiya"))throw Error("invalid source admission");
  const ctx=new OffscreenCanvas(180,180).getContext("2d",{willReadFrequently:true}),rows=[];
  function paint(f,face=1,shadow=false){
   ctx.clearRect(0,0,180,180);
   const a={frame:f,x:90,y:130,facing:face},ok=d.draw(ctx,a,shadow),rgba=ctx.getImageData(0,0,180,180).data;
   let pixels=0,alpha=0;for(let j=3;j<rgba.length;j+=4){if(rgba[j])pixels++;alpha=Math.max(alpha,rgba[j]);}
   return {f,ok,pixels,alpha,body:d.body(a)};
  }
  for(let f=d.first;f<d.idle;f++){const a=paint(f),b=paint(f,-1);rows.push({...a,mirror:b.body,mirrorPixels:b.pixels});}
  const buf=d.audio,off=new OfflineAudioContext(buf.numberOfChannels,buf.length,buf.sampleRate),node=off.createBufferSource();
  node.buffer=buf;node.connect(off.destination);node.start();const rendered=await off.startRendering();
  const r={timing:[d.first,d.cue,d.launch,d.brake,d.idle],rows,offset:d.offset,shadow:paint(32,1,true),dust:!!d.dust(1)?.cell,sound:[rendered.length,rendered.sampleRate,rendered.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  d.dispose();return {...r,disposed:!m.isOriginalArcadeCandidateDash(d)&&!paint(35).ok&&!paint(35).body};
 });
 assert.deepEqual(report.timing,[25,26,28,32,40]);assert.equal(report.offset,null);
 assert(report.rows.every(r=>r.ok));
 assert.deepEqual(report.rows.filter(r=>!r.pixels).map(r=>r.f),[28,29,30,31]);
 assert.deepEqual(report.rows.filter(r=>r.body).map(r=>r.f),[35,36,37,38,39]);
 assert(report.rows.filter(r=>r.f>=32&&r.f<=34).every(r=>r.alpha===79&&r.pixels>0));
 assert(report.rows.filter(r=>r.body).every(r=>Math.abs(r.body.x+r.mirror.x+r.body.width-180)<1e-6));
 assert(report.rows.filter(r=>r.pixels).every(r=>r.mirrorPixels>0));
 assert(!report.shadow.ok&&!report.shadow.pixels&&report.dust&&report.disposed);assert.deepEqual(report.sound,[17952,22050,true]);
 for(const missing of ["stock-jiraiya-dash/manifest.json","stock-jiraiya-dash/actor.png","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+missing;await p.route(match,q=>q.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"jiraiya"}))));
  await p.unroute(match);
 }
 console.log(JSON.stringify(report));
}finally{await browser.close();}
