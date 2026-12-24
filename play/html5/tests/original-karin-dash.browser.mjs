// Signed dash actor and common original #386 dust/#18 sound. F22–35, no projected substitute for hidden cels.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/original-arcade-candidate-dash.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const D=await import("./original-arcade-candidate-dash.mjs"),pack=await D.loadOriginalArcadeCandidateDash({id:"karin"});
  if(!D.isOriginalArcadeCandidateDash(pack,"karin"))throw Error("unavailable original");
  const ctx=new OffscreenCanvas(100,140).getContext("2d"),draw=ctx.drawImage.bind(ctx),calls=[];
  ctx.drawImage=function(...args){const m=ctx.getTransform();calls.push([m.b,m.c]);return draw(...args);};
  const rows=Array.from({length:14},(_,i)=>{calls.length=0;const a={frame:22+i,x:60,y:105,facing:1};
   const valid=pack.draw(ctx,a),visible=calls.length,matrix=calls[0]??null;
   return [a.frame,valid,visible,!!pack.body(a),matrix];});
  const report={timing:[pack.first,pack.launch,pack.brake,pack.idle],rows,sound:[pack.audio.length,pack.audio.sampleRate],dust:!!pack.dust(1),shadow:pack.draw(ctx,{frame:22,x:60,y:105,facing:1},true)};
  pack.dispose();return {...report,disposed:!D.isOriginalArcadeCandidateDash(pack,"karin")};
 });
 assert.deepEqual(r.timing,[22,25,32,36]);assert(r.rows.every(a=>a[1]));assert.deepEqual(r.rows.filter(a=>a[2]===0).map(a=>a[0]),[25,26,27,28,29,30]);
 assert.deepEqual(r.rows.filter(a=>a[3]).map(a=>a[0]),[22,32,33,34,35]);assert(r.rows[0][4][0]<0&&r.rows[0][4][1]>0);
 assert.deepEqual(r.sound,[17952,22050]);assert(r.dust&&r.disposed&&!r.shadow);
 for(const missing of ["stock-karin-dash/actor.png","stock-ground-dash-fx/dash.wav"]){
  const match="**/assets/"+missing;await p.route(match,r=>r.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"karin"}))));
  await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}
