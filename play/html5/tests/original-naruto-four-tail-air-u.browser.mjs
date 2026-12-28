import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","sound-75.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-air-u/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-air-u.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-air-u.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailAirU({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],hits=[],bodies=[],cues=[];
  for(const d of [1,-1]){const set=new Set();for(let n=106;n<=121;n++){ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d))throw Error("missing art");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank");set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}
  for(let n=106;n<=121;n++){const r=v.frame(n);if(r.body)bodies.push(n);if(r.hit)hits.push([n,r.hit.vo,r.hit.rect]);const s=v.sound(n);if(s)cues.push([n,s.length,s.sampleRate,s.numberOfChannels]);}
  const s=v.sound(109),raw=await fetch("../assets/naruto-down-j/sound-75.wav").then(r=>r.arrayBuffer()),mono=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw),src=mono.getChannelData(0);let envelope=true;
  for(let c=0;c<2;c++)for(let i=0;i<src.length;i++){const expected=src[i]*[16532,15646][c]/32768*Math.max(0,1-i*4/33366);if(Math.abs(expected-s.getChannelData(c)[i])>1e-7)envelope=false;}
  ctx.clearRect(0,0,440,310);v.draw(ctx,110,220,250,1);const std=ctx.getImageData(0,0,440,310).data;ctx.clearRect(0,0,440,310);v.draw(ctx,110,220,250,1,{shadowed:true});const red=ctx.getImageData(0,0,440,310).data;let tint=0;
  for(let i=0;i<red.length;i+=4)if(red[i+3]===255&&std[i+3]===255){if(red[i]!==255||red[i+1]!==std[i+1]||red[i+2]!==std[i+2])throw Error("red offset differs");tint++;}
  const own=m.isOriginalNarutoFourTailAirU(v)&&!m.isOriginalNarutoFourTailAirU({...v}),deny=!v.frame(105)&&!v.frame(122);v.dispose();return {counts,bodies,hits,cues,envelope,tint,own,deny,dead:!v.frame(106)&&!v.sound(109)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead);assert.deepEqual(r.counts,[8,8]);assert.deepEqual(r.bodies,Array.from({length:16},(_,i)=>106+i));assert.deepEqual(r.hits.map(h=>[h[0],h[1].power,h[1].hitType,h[1].hitx,h[1].hity,h[1].hurtType]),Array.from({length:12},(_,i)=>[110+i,80,3,3,5,0]));assert.equal(r.hits[0][2].x,-40.1);assert.deepEqual(r.cues,[[109,9792,11025,2]]);assert(r.envelope&&r.tint>0);console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
