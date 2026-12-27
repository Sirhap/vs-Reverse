import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","motion.png","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});if(bad==="tamper")await p.route("**/naruto-four-tail-motion/motion.png",r=>r.fulfill({status:200,contentType:"image/png",body:"!"}));
 else if(bad&&bad!=="abort")await p.route("**/naruto-four-tail-motion/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-motion.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-four-tail-motion.mjs"),ctl=new AbortController();if(abort)ctl.abort();
  const v=await m.loadOriginalNarutoFourTailMotion({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(240,220).getContext("2d",{willReadFrequently:true}),counts=[],rects=[];
  for(const d of [1,-1]){for(const idle of [true,false]){const set=new Set();
   for(let n=0;n<(idle?18:17);n++){ctx.clearRect(0,0,240,220);if(!v.draw(ctx,idle?1:n+10,120,140,d,n))throw Error("missing source frame");const a=ctx.getImageData(0,0,240,220).data;if(!a.some((v,i)=>i%4===3&&v))throw Error("blank source");set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}
   rects.push(v.bodyArea(1,120,140,d));}
  const hurts=[];for(const d of [-1,1]){const variety=new Set();
   for(let n=940;n<948;n++){ctx.clearRect(0,0,240,220);if(!v.draw(ctx,n,120,140,d)||!v.bodyArea(n,0,0,d))throw Error("missing original hurt frame");const a=ctx.getImageData(0,0,240,220).data;if(!a.some((v,i)=>i%4===3&&v))throw Error("blank hurt");variety.add(a.reduce((h,x)=>(h*31+x)|0,0));}hurts.push(variety.size);}
  const own=m.isOriginalNarutoFourTailMotion(v)&&!m.isOriginalNarutoFourTailMotion({...v}),denied=[0,2,9,27,1.5,939,948].every(n=>!v.draw(ctx,n,0,0,1)&&!v.bodyArea(n,0,0,1));v.dispose();return {counts,hurts,rects,own,denied,dead:!v.draw(ctx,1,0,0,1)};
 },bad==="abort");
 if(bad)assert.equal(r,null);else{assert(r.own&&r.denied&&r.dead);assert.deepEqual(r.hurts,[3,3]);assert.deepEqual(r.counts,[5,8,5,8]);assert.equal(r.rects[0].x,109.55);assert.equal(r.rects[0].y,114.6);assert.equal(r.rects[1].x,240-r.rects[0].x-r.rects[0].width);assert(r.rects[0].width>30&&r.rects[0].width<31&&r.rects[0].height>26&&r.rects[0].height<27);console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
