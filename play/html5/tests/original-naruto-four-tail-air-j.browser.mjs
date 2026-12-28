import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","naruto-j-swing.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-air-j/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-air-j.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-air-j.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailAirJ({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],hits=[],bodies=[],cues=[];
  for(const d of [1,-1]){const set=new Set();for(let n=90;n<=100;n++){ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d))throw Error("missing art");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank");set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}
  for(let n=90;n<=100;n++){const r=v.frame(n);if(r.body)bodies.push(n);if(r.hit)hits.push([n,r.hit.vo,r.hit.rect]);const s=v.sound(n);if(s)cues.push([n,s.length,s.sampleRate,s.numberOfChannels]);}
  const own=m.isOriginalNarutoFourTailAirJ(v)&&!m.isOriginalNarutoFourTailAirJ({...v}),deny=!v.frame(89)&&!v.frame(101);v.dispose();return {counts,bodies,hits,cues,own,deny,dead:!v.frame(90)&&!v.sound(92)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.counts,[6,6]);assert.deepEqual(r.bodies,Array.from({length:11},(_,i)=>90+i));assert.deepEqual(r.hits.map(h=>[h[0],h[1].power,h[1].hitType,h[1].hitx,h[1].hity,h[1].hurtType]),[[94,40,3,3,6,0],[95,40,3,3,6,0],[96,40,3,3,6,0]]);assert.equal(r.hits[0][2].x,14.35);assert.deepEqual(r.cues,[[92,8064,44100,1]]);console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
