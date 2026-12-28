import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-one-tail-throw1/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-one-tail-throw1.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-one-tail-throw1.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoOneTailThrow1({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],hits=[],bodies=[];
  for(const d of [1,-1]){const set=new Set();for(let n=438;n<=452;n++){ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d))throw Error("missing art");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank");set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}
  for(let n=438;n<=452;n++){const r=v.frame(n);if(r.body)bodies.push(n);if(r.hit)hits.push([n,r.hit.vo,r.hit.rect]);}
  const own=m.isOriginalNarutoOneTailThrow1(v)&&!m.isOriginalNarutoOneTailThrow1({...v}),deny=!v.frame(437)&&!v.frame(453);v.dispose();return {counts,bodies,hits,own,deny,dead:!v.frame(438)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.counts,[5,5]);assert.deepEqual(r.bodies,Array.from({length:15},(_,i)=>438+i));assert.deepEqual(r.hits.map(h=>[h[0],h[1].power,h[1].hitType,h[1].hitx,h[1].hity,h[1].isBreakDef]),[[439,0,11,0,0,true],[440,0,11,0,0,true],[445,50,6,5,-3,false],[446,50,6,5,-3,false]]);assert(Math.abs(r.hits[0][2].x-0.6)<1e-7);assert(Math.abs(r.hits[2][2].x+4.3)<1e-7);console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
