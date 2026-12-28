import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-throw2/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-throw2.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-throw2.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailThrow2({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],hits=[],bodies=[],tints=[];
  let frame,call=0;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...args)=>{if(frame>=573&&frame<=582&&call===1){const [x,y,w,h]=args,p=im.getContext("2d").getImageData(x,y,w,h).data;let n=0;for(let i=0;i<p.length;i+=4)if(p[i+3]===255){if(p[i]!==255||p[i+2]!==0)throw Error("source depth24 color transform");n++;}tints.push([frame,n]);}call++;return draw(im,...args);};
  for(const d of [1,-1]){const set=new Set();for(let n=565;n<=583;n++){frame=n;call=0;ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d))throw Error("missing art");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank");set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}
  for(let n=565;n<=583;n++){const r=v.frame(n);if(r.body)bodies.push(n);if(r.hit)hits.push([n,r.hit.vo,r.hit.rect]);}
  const own=m.isOriginalNarutoFourTailThrow2(v)&&!m.isOriginalNarutoFourTailThrow2({...v}),deny=!v.frame(564)&&!v.frame(584);v.dispose();return {counts,bodies,hits,tints,own,deny,dead:!v.frame(565)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.counts,[13,13]);assert.equal(r.tints.length,20);assert(r.tints.reduce((n,v)=>n+v[1],0)>0);assert.deepEqual(r.bodies,Array.from({length:19},(_,i)=>565+i));assert.deepEqual(r.hits.map(h=>[h[0],h[1].power,h[1].hitType,h[1].hitx,h[1].hity,h[1].isBreakDef]),[[566,0,11,0,0,true],[567,0,11,0,0,true],[573,150,3,10,0,false],[574,150,3,10,0,false],[575,150,3,10,0,false]]);assert.equal(r.hits[0][2].x,4.05);assert.equal(r.hits[2][2].x,14.7);console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
