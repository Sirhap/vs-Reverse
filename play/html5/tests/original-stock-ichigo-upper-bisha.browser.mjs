import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{const p=await b.newPage();await p.route("**/upper-source",r=>r.fulfill({contentType:"text/html",body:"<canvas/>"}));await p.goto(new URL("upper-source",url).href);
 const r=await p.evaluate(async()=>{
  const M=await import("./core/original-stock-ichigo-upper-bisha.mjs"),G=await import("./core/original-stock-ichigo-ground-bisha.mjs"),g=await G.loadOriginalIchigoGroundBisha(),a=await M.loadOriginalIchigoUpperBisha(g);
  const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),cells=[],facts=[];
  let childDifferent=0;for(const facing of [1,-1])for(let frame=617;frame<=660;frame++){
   const sample=(c)=>{ctx.clearRect(0,0,800,600);if(!a.draw(ctx,{x:400,y:390,facing,frame,overlayChild:c}))throw Error("missing original frame");const d=ctx.getImageData(0,0,800,600).data;let h=2166136261,pixels=0;for(let i=0;i<d.length;i+=4)if(d[i+3]){pixels++;h=Math.imul(h^i^d[i]^d[i+1]<<8^d[i+3]<<16,16777619);}return [h,pixels];};
   const [h,n]=sample(1);if(!n)throw Error("zero source ink");cells.push(n);if(frame>=637&&frame<657&&sample(2)[0]!==h)childDifferent++;
  }
  for(let f=616;f<=661;f++)facts.push([f,!!a.body(f),!!a.hit(f),a.cue(f)?.length??null]);
  const marker=a.hit(637),body=a.body(632),g0=a.body(617),rejected=await M.loadOriginalIchigoUpperBisha({...g})===null;
  g.dispose();const dead=!M.isOriginalIchigoUpperBisha(a)&&!a.draw(ctx,{x:400,y:390,facing:1,frame:637})&&a.body(637)===null;a.dispose();
  return {count:cells.length,childDifferent,minimum:Math.min(...cells),facts,marker,body,g0,rejected,dead};
 });
 assert.equal(r.count,88);assert.equal(r.childDifferent,40);assert(r.rejected&&r.dead);assert.notDeepEqual(r.body,r.g0);
 assert.deepEqual(r.facts.filter(q=>q[1]).map(q=>q[0]),[617,618,...Array.from({length:29},(_,i)=>632+i)]);
 assert.deepEqual(r.facts.filter(q=>q[2]).map(q=>q[0]),Array.from({length:14},(_,i)=>637+i));
 assert.deepEqual(r.facts.filter(q=>q[3]).map(q=>[q[0],q[3]]),[[619,13248],[635,22219],[636,21629]]);
 const bad=[];for(const path of ["manifest.json","upper.png"])for(const corrupt of [false,true]){
  const route="**/stock-ichigo-upper-bisha/"+path;
  await p.route(route,async req=>{if(!corrupt)return req.abort();const res=await req.fetch(),buf=Buffer.from(await res.body());buf[Math.floor(buf.length/2)]^=1;return req.fulfill({response:res,body:buf});});
  bad.push(await p.evaluate(async()=>{const G=await import("./core/original-stock-ichigo-ground-bisha.mjs"),M=await import("./core/original-stock-ichigo-upper-bisha.mjs"),g=await G.loadOriginalIchigoGroundBisha(),a=await M.loadOriginalIchigoUpperBisha(g);g.dispose();return !a;}));await p.unroute(route);
 }
 assert(bad.every(Boolean));const {facts,...summary}=r;console.log(JSON.stringify({...summary,negative:bad.length}));
}finally{await b.close();}
