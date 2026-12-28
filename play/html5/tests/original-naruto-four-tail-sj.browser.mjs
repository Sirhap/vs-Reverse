import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-sj/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-sj.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-sj.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailSJ({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],hits=[],bodies=[],blank=[];
  for(const d of [1,-1]){const set=new Set();for(let n=310;n<=344;n++){ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d))throw Error("missing art");const a=ctx.getImageData(0,0,440,310).data;const visible=a.some((x,i)=>i%4===3&&x);if(visible===(n>=318&&n<=324))throw Error("unexpected blank");if(!visible&&d===1)blank.push(n);if(visible)set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}
  for(let n=310;n<=344;n++){const r=v.frame(n);if(r.body)bodies.push(n);if(r.hit)hits.push([n,r.hit.vo]);}
  const own=m.isOriginalNarutoFourTailSJ(v)&&!m.isOriginalNarutoFourTailSJ({...v}),deny=!v.frame(309)&&!v.frame(345);v.dispose();return {counts,bodies,blank,hits,own,deny,dead:!v.frame(310)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.blank,[318,319,320,321,322,323,324]);assert.deepEqual(r.bodies,[310,311,...Array.from({length:17},(_,i)=>328+i)]);assert.deepEqual(r.hits.map(h=>h[0]),[329,330,331]);assert(r.hits.every(h=>h[1].power===100&&h[1].hitType===5&&h[1].hity===-5));console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
