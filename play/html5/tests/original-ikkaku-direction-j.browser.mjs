import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-ikkaku.mjs",url).href);
 const r=await p.evaluate(async()=>{const m=await import(location.href),s=await m.loadOriginalIkkakuDirectionJ(),ctx=document.createElement("canvas");ctx.width=600;ctx.height=600;const c=ctx.getContext("2d"),hits=[],draws=[],audio=[];
  for(const [a,b] of [[235,268],[272,292],[302,362]])for(let f=a;f<b;f++){c.clearRect(0,0,600,600);if(s.draw(c,f,300,300,1)&&c.getImageData(0,0,600,600).data.some((v,i)=>i%4===3&&v>0))draws.push(f);const a=s.attackArea(f,300,300,1),z=s.attackArea(f,300,300,-1);if(a)hits.push([f,a,z]);const k=s.sound(f);if(k)audio.push([f,k.length,k.sampleRate,k.numberOfChannels]);}
  s.dispose();return {hits,draws,audio};});
 assert.deepEqual(r.hits.map(x=>x[0]),[250,251,252,273,274,275,...Array.from({length:30},(_,i)=>305+i),338,339]);assert.equal(r.draws.length,113);for(const [,a,z] of r.hits)assert(Math.abs(a.x+z.x+a.width-600)<1e-7&&a.width>0&&a.height>0);
 assert.deepEqual(r.audio,[[237,4428,22050,1],[250,8261,22050,2],[273,8261,22050,2],[303,4428,22050,1],...Array.from({length:12},(_,i)=>[305+3*i,2778,44100,1])]);
 for(const part of ["manifest.json","actor.png","sound-48.wav"]){await p.route("**/stock-ikkaku-direction-j/"+part,x=>x.abort());assert(await p.evaluate(async()=>(await (await import(location.href)).loadOriginalIkkakuDirectionJ())===null));await p.unroute("**/stock-ikkaku-direction-j/"+part);}
 console.log(JSON.stringify({frames:r.draws.length,hit:r.hits.map(x=>x[0]),audio:r.audio,missing:3}));}finally{await b.close();}
