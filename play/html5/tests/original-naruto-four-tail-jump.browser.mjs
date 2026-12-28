import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-jump/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-jump.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-jump.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailJump({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),shapes=[],bodies=[];
  for(const d of [1,-1]){const rows={};for(let n=48;n<=79;n++){const seq=[];for(let c=0;c<4;c++){ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d,c))throw Error("missing pose");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank");seq.push(a.reduce((h,x)=>(h*31+x)|0,0));}rows[n]=seq;}shapes.push(rows);}
  for(let n=48;n<=79;n++)bodies.push(v.frame(n).body);
  const own=m.isOriginalNarutoFourTailJump(v)&&!m.isOriginalNarutoFourTailJump({...v}),deny=!v.frame(47)&&!v.frame(80)&&!v.draw(ctx,55,220,250,1,4);v.dispose();return {shapes,bodies,own,deny,dead:!v.frame(48)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert(r.bodies.every(b=>b.x===-10.45&&Math.abs(b.y+25.4)<1e-8));for(const s of r.shapes){for(let n=48;n<=79;n++){const q=s[n];if(n>=55&&n<=74){assert(q[0]===q[1]&&q[2]===q[3]&&q[0]!==q[2]);}else assert(q.every(x=>x===q[0]));}assert.deepEqual(s[55],s[63]);assert.notDeepEqual(s[55],s[69]);assert.notDeepEqual(s[75],s[79]);}console.log(JSON.stringify({frames:r.bodies.length,threeRoots:r.shapes.map(s=>[s[55],s[63],s[69]])}));}await p.close();
}}finally{await b.close();}
