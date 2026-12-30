import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-ikkaku.mjs",url).href);
 const r=await p.evaluate(async()=>{const m=await import(location.href),s=await m.loadOriginalIkkakuAir(),canvas=document.createElement("canvas");canvas.width=600;canvas.height=600;const c=canvas.getContext("2d"),draws=[],hit=[],audio=[];
 for(const [lo,hi] of [[89,102],[107,148]])for(let f=lo;f<hi;f++){c.clearRect(0,0,600,600);if(s.draw(c,f,300,300,1)&&c.getImageData(0,0,600,600).data.some((v,i)=>i%4===3&&v>0))draws.push(f);const a=s.attackArea(f,300,300,1),z=s.attackArea(f,300,300,-1);if(a)hit.push([f,a,z]);const pcm=s.sound(f);if(pcm)audio.push([f,pcm.length,pcm.sampleRate,pcm.numberOfChannels]);}
 s.dispose();return {draws,hit,audio};});assert.equal(r.draws.length,54);assert.deepEqual(r.hit.map(q=>q[0]),[93,94,...Array.from({length:14},(_,i)=>113+i),131,132,133]);for(const [,a,z] of r.hit){assert(Math.abs(a.x+z.x+a.width-600)<1e-7&&a.width>0&&a.height>0);}
 assert.deepEqual(r.audio,[[93,2778,44100,1],[112,2778,44100,1],[120,2778,44100,1],[129,25980,22050,1]]);
 for(const part of ["manifest.json","actor.png","sound-62.wav"]){await p.route("**/stock-ikkaku-air/"+part,r=>r.abort());assert(await p.evaluate(async()=>(await (await import(location.href)).loadOriginalIkkakuAir())===null));await p.unroute("**/stock-ikkaku-air/"+part);}
 console.log(JSON.stringify({frames:r.draws.length,hit:r.hit.map(q=>q[0]),audio:r.audio,missing:3}));}finally{await b.close();}
