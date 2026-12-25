import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),url=new URL(process.env.BVN_PREVIEW_URL);
 await p.goto(new URL("core/original-arcade-candidate-dash.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),P=await import("./original-stock-toushirou-wanjie.mjs");
  const d=await D.loadOriginalArcadeCandidateDash({id:"toushirou_wanjie"}),src=await P.loadOriginalToushirouWanjieDash();
  if(!D.isOriginalArcadeCandidateDash(d,"toushirou_wanjie")||D.isOriginalArcadeCandidateDash({...d},"toushirou_wanjie"))throw Error("signed pack");
  const ctx=new OffscreenCanvas(180,180).getContext("2d",{willReadFrequently:true}),rows=[];ctx.imageSmoothingEnabled=false;
  const render=(fn)=>{ctx.clearRect(0,0,180,180);const ok=fn(),rgba=ctx.getImageData(0,0,180,180).data;return {ok,rgba};};
  const actor=(frame,face=1,shadow=false)=>render(()=>d.draw(ctx,{frame,x:90,y:130,facing:face},shadow));
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  for(let frame=20;frame<30;frame++){
   const a=actor(frame),expected=render(()=>src.draw(ctx,frame,90,130,1,frame<27?frame-20:0));
   const shadow=actor(frame,1,true),mir=actor(frame,-1),body=d.body({frame,x:90,y:130,facing:1}),reverse=d.body({frame,x:90,y:130,facing:-1});
   let ink=0,alpha=0,shadePixels=0,errors=0;
   for(let i=0;i<a.rgba.length;i+=4){
    if(a.rgba[i+3])ink++;alpha=Math.max(alpha,a.rgba[i+3]);
    if(a.rgba[i+3]!==shadow.rgba[i+3])errors++;
    if(a.rgba[i+3]===255){
     shadePixels++;if([0,1,2].some(j=>Math.abs(shadow.rgba[i+j]-Math.min(255,Math.max(0,a.rgba[i+j]+[0,100,255][j])))>1))errors++;
    }
   }
   rows.push({frame,valid:a.ok&&shadow.ok&&mir.ok,sameChild:same(a.rgba,expected.rgba),ink,alpha,shadePixels,errors,body,reverse,different:!same(a.rgba,mir.rgba)});
  }
  const audio=d.audio,off=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),node=off.createBufferSource();
  node.buffer=audio;node.connect(off.destination);node.start();const pcm=await off.startRendering();
  const status={timing:[d.first,d.launch,d.brake,d.idle],speed:d.rawSpeed,offset:d.offset,rows,dust:!!d.dust(1)?.cell,sound:[pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  d.dispose();src.dispose();return {...status,released:!D.isOriginalArcadeCandidateDash(d)&&!actor(29).ok&&!d.body({frame:29,x:90,y:130,facing:1})};
 });
 assert.deepEqual(r.timing,[20,21,27,30]);assert.deepEqual(r.offset,[0,100,255]);assert(r.dust&&r.released);assert.equal(r.speed,32);
 assert.deepEqual(r.sound,[17952,22050,true]);assert(r.rows.every(v=>v.valid&&v.sameChild&&v.ink>0&&v.errors===0&&v.different));
 assert(r.rows.every(v=>v.alpha===255));
 assert.deepEqual(r.rows.filter(v=>v.body).map(v=>v.frame),Array.from({length:10},(_,i)=>20+i));assert(r.rows.filter(v=>v.body).every(v=>Math.abs(v.body.x+v.reverse.x+v.body.width-180)<1e-7));
 assert(r.rows.some(v=>v.shadePixels>5));
 for(const missing of ["stock-toushirou-wanjie-dash/actor.png","stock-toushirou-wanjie-dash/shadow.png","stock-toushirou-wanjie-dash/manifest.json","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+missing;await p.route(match,q=>q.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"toushirou_wanjie"}))));await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
