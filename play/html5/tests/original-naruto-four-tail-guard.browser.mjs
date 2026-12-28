import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-guard/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/naruto-four-tail-guard/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-guard.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-guard.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailGuard({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],bodies=[];
  for(const d of [1,-1]){const set=new Set();for(let n=916;n<=939;n++){const h=[];for(let c=0;c<4;c++){ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d,c))throw Error("missing art");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank");h.push(a.reduce((h,x)=>(h*31+x)|0,0));set.add(h.at(-1));}if(new Set(h).size!==(n>=918&&n<=921?2:1)||h[0]!==h[1]||h[2]!==h[3])throw Error("bad child "+n);if(d===1)bodies.push(v.frame(n).body);}counts.push(set.size);}
  const own=m.isOriginalNarutoFourTailGuard(v)&&!m.isOriginalNarutoFourTailGuard({...v}),deny=!v.frame(915)&&!v.frame(940)&&!v.draw(ctx,918,220,250,1,4);v.dispose();return {counts,bodies,own,deny,dead:!v.frame(916)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.counts,[3,3]);assert.equal(r.bodies.length,24);assert(r.bodies.every(b=>Math.abs(b.x+10.45)<1e-7&&Math.abs(b.y+25.4)<1e-7&&Math.abs(b.width-30.63933792114258)<1e-7));console.log(JSON.stringify({counts:r.counts,body:r.bodies[0],frames:r.bodies.length}));}await p.close();
}}finally{await b.close();}
