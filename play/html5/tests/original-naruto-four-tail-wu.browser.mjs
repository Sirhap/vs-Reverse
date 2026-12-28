import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","sound-115.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-wu/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));
 else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-wu.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-wu.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailWU({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),counts=[],hits=[],pcm=[];let black=0;
  for(const d of [1,-1]){const set=new Set();for(let n=440;n<=480;n++){ctx.clearRect(0,0,440,310);if(!v.draw(ctx,n,220,250,d))throw Error("missing art");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank source");set.add(a.reduce((h,x)=>(h*31+x)|0,0));if(n===446){let seen=0;for(let i=0;i<a.length;i+=4)if(a[i+3]===255&&!a[i]&&!a[i+1]&&!a[i+2])seen++;black=Math.max(black,seen);}}counts.push(set.size);}
  for(let n=440;n<=480;n++){const h=v.frame(n).hit;if(h)hits.push([n,h.vo.id,h.vo.power]);const a=v.sound(n);if(a)pcm.push([n,a.length,a.sampleRate,a.numberOfChannels]);}
  const own=m.isOriginalNarutoFourTailWU(v)&&!m.isOriginalNarutoFourTailWU({...v}),deny=!v.frame(439)&&!v.frame(481)&&!v.sound(447);v.dispose();return {counts,hits,pcm,black,own,deny,dead:!v.frame(440)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.dead&&r.black>1000);assert.deepEqual(r.hits,[[446,"zh3",20],[447,"zh3",20],[455,"zh3",20],[456,"zh3",20],[464,"zh3",20],[465,"zh3",20],[473,"zh33",30],[474,"zh33",30]]);assert.deepEqual(r.pcm,[446,455,464,473].map(n=>[n,8261,22050,1]));console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
