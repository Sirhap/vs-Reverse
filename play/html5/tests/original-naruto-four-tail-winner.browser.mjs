import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});if(bad==="tamper")await p.route("**/naruto-four-tail-winner/move.png",r=>r.fulfill({status:200,contentType:"image/png",body:"!"}));
 else if(bad&&bad!=="abort")await p.route("**/naruto-four-tail-winner/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-winner.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-winner.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailWinner({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(400,280).getContext("2d",{willReadFrequently:true}),counts=[],paint=(n,d,c)=>{ctx.clearRect(0,0,400,280);if(!v.draw(ctx,n,200,180,d,c))throw Error("missing victory frame");const a=ctx.getImageData(0,0,400,280).data;if(!a.some((v,i)=>i%4===3&&v))throw Error("empty");return a.reduce((h,v)=>(h*31+v)|0,0);};
  for(const d of [1,-1]){const parent=new Set(),child=new Set();for(let n=1116;n<=1138;n++)parent.add(paint(n,d,1));for(let n=1;n<=22;n++)child.add(paint(1138,d,n));counts.push([parent.size,child.size]);}
  const own=m.isOriginalNarutoFourTailWinner(v)&&!m.isOriginalNarutoFourTailWinner({...v}),deny=!v.draw(ctx,1115,0,0,1)&&!v.draw(ctx,1139,0,0,1)&&!v.draw(ctx,1138,0,0,1,23);v.dispose();return {counts,own,deny,disposed:!v.draw(ctx,1138,0,0,1)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert.deepEqual(r.counts,[[9,2],[9,2]]);assert(r.own&&r.deny&&r.disposed);console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
