import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","sound-115.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-one-tail-u/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-one-tail-u.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-one-tail-u.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoOneTailU({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],hits=[],bodies=[],cues=[];
  for(const d of [1,-1]){const set=new Set();for(let n=338;n<=361;n++){ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d))throw Error("missing art");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank");set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}
  for(let n=338;n<=361;n++){const row=v.frame(n);bodies.push(row.body);if(row.hit)hits.push([n,row.hit.vo,row.hit.rect]);const s=v.sound(n);if(s)cues.push([n,s.length,s.sampleRate,s.numberOfChannels]);}
  const raw=await new OfflineAudioContext(1,1,22050).decodeAudioData(await(await fetch("../assets/naruto-zhao3/sound-115.wav")).arrayBuffer()),pcm=v.sound(341),mono=raw.getChannelData(0);
  let maxError=0;for(let c=0;c<2;c++)for(let i=0;i<mono.length;i++)maxError=Math.max(maxError,Math.abs(pcm.getChannelData(c)[i]-mono[i]*[20369,20665][c]/32768));
  const own=m.isOriginalNarutoOneTailU(v)&&!m.isOriginalNarutoOneTailU({...v}),deny=!v.frame(337)&&!v.frame(362),same=pcm===v.sound(346);v.dispose();return {counts,bodies,hits,cues,own,deny,same,maxError,dead:!v.frame(338)&&!v.sound(341)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead&&r.same&&r.maxError<1e-7);assert.deepEqual(r.counts,[10,10]);assert.equal(r.bodies.length,24);assert(r.bodies.every(b=>Math.abs(b.x+19.65)<1e-7&&Math.abs(b.y+25.4)<1e-7));assert.deepEqual(r.hits.map(h=>[h[0],h[1].id,h[1].power,h[1].hitType,h[1].hitx,h[1].hity]),[[342,"zh1",20,1,2,0],[343,"zh1",20,1,2,0],[346,"zh11",20,2,-4,0],[347,"zh11",20,2,-4,0],[348,"zh11",20,2,-4,0]]);assert.deepEqual(r.cues,[[341,8261,22050,2],[346,8261,22050,2]]);assert(r.hits.every(h=>Math.abs(h[2].x-41.05)<1e-7));console.log(JSON.stringify({counts:r.counts,body:r.bodies[0],hits:r.hits,cues:r.cues,maxError:r.maxError}));}await p.close();
}}finally{await b.close();}
