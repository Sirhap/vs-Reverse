import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","sound-296.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-down-u/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));
 else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-down-u.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{const m=await import("./original-naruto-four-tail-down-u.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailDownU({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(460,320).getContext("2d",{willReadFrequently:true}),sets=[],hits=[];
  for(const d of [1,-1]){const set=new Set();for(let n=403;n<426;n++){ctx.clearRect(0,0,460,320);if(!v.draw(ctx,n,230,220,d))throw Error("missing cel");const a=ctx.getImageData(0,0,460,320).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank original");set.add(a.reduce((h,x)=>(h*31+x)|0,0));const h=v.frame(n).hit;if(h&&d===1)hits.push([n,h]);}sets.push(set.size);}
  const z=v.sound(409),pcm=[z.length,z.sampleRate,z.numberOfChannels],own=m.isOriginalNarutoFourTailDownU(v)&&!m.isOriginalNarutoFourTailDownU({...v}),deny=!v.frame(402)&&!v.frame(426)&&!v.sound(410);
  v.dispose();return {sets,hits,pcm,own,deny,disposed:!v.frame(409)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.deny&&r.disposed);assert.deepEqual(r.sets,[11,11]);assert.deepEqual(r.hits.map(x=>x[0]),Array.from({length:10},(_,i)=>409+i));assert.equal(new Set(r.hits.map(x=>JSON.stringify(x[1].rect))).size,5);assert.deepEqual(r.hits[0][1].vo,{id:"zh2",power:110,hitType:5,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});assert.deepEqual(r.pcm,[11291,22050,1]);console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
