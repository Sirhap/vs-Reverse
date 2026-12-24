import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-arcade-candidate-dash.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),pack=await D.loadOriginalArcadeCandidateDash({id:"itachi"});
  if(!D.isOriginalArcadeCandidateDash(pack,"itachi"))throw Error("unavailable original");
  const ctx=new OffscreenCanvas(100,140).getContext("2d"),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...args){const m=ctx.getTransform();calls.push([m.a,m.d]);return draw(...args);};
  const rows=Array.from({length:11},(_,i)=>{calls.length=0;const a={frame:25+i,x:60,y:105,facing:1};
   const valid=pack.draw(ctx,a),visible=calls.length,matrix=calls[0]??null;
   return [a.frame,valid,visible,!!pack.body(a),matrix];});
  const buf=pack.audio,audio=new OfflineAudioContext(buf.numberOfChannels,buf.length,buf.sampleRate),node=audio.createBufferSource();node.buffer=buf;node.connect(audio.destination);node.start();const rendered=await audio.startRendering();
  const report={timing:[pack.first,pack.launch,pack.brake,pack.idle],rows,sound:[rendered.length,rendered.sampleRate,rendered.getChannelData(0).some(v=>Math.abs(v)>.005)],dust:!!pack.dust(1),shadow:pack.draw(ctx,{frame:25,x:60,y:105,facing:1},true)};
  pack.dispose();return {...report,disposed:!D.isOriginalArcadeCandidateDash(pack,"itachi")};
 });
 assert.deepEqual(r.timing,[25,27,34,36]);assert(r.rows.every(a=>a[1]));assert.deepEqual(r.rows.filter(a=>a[2]===0).map(a=>a[0]),[29,30,31,32,33]);
 assert.deepEqual(r.rows.filter(a=>a[3]).map(a=>a[0]),[25,34,35]);assert.deepEqual(r.rows[0][4],[65628/65536,65628/65536]);
 assert.deepEqual(r.sound,[17952,22050,true]);assert(r.dust&&r.disposed&&!r.shadow);
 for(const missing of ["stock-itachi-dash/actor.png","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+missing;await p.route(match,r=>r.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"itachi"}))));
  await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
