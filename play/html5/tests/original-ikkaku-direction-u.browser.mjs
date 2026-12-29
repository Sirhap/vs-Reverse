import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage();await p.goto(new URL("core/original-stock-ikkaku.mjs",url).href);
 const r=await p.evaluate(async()=>{const m=await import(location.href),s=await m.loadOriginalIkkakuDirectionU(),ctx=document.createElement("canvas");ctx.width=600;ctx.height=600;const c=ctx.getContext("2d"),hits=[],draws=[],audio=[],blends=[];
 const original=c.drawImage;c.drawImage=function(...a){if(this.globalCompositeOperation==="lighten")blends.push(f);return original.apply(this,a);};let f=0;
 let cyan=false;
 for(const [a,b] of [[366,390],[408,438],[478,498]])for(f=a;f<b;f++){c.clearRect(0,0,600,600);const drawn=s.draw(c,f,300,300,1),data=c.getImageData(0,0,600,600).data;if(drawn&&data.some((v,i)=>i%4===3&&v>0))draws.push(f);if(f===487)for(let i=0;i<data.length;i+=4)if(data[i+3]&&data[i+1]===255&&data[i+2]===255)cyan=true;
 const a=s.attackArea(f,300,300,1),z=s.attackArea(f,300,300,-1);if(a)hits.push([f,a,z]);const pcm=s.sound(f);if(pcm)audio.push([f,pcm.length,pcm.sampleRate,pcm.numberOfChannels]);}
 const silent=s.silentCue(372);s.dispose();return {hits,draws,audio,blends,silent,cyan};});
 assert.equal(r.draws.length,74);assert.deepEqual(r.hits.map(x=>x[0]),[372,373,374,420,421,422,423,424,425,482,483,484,485,486,487,488,489]);for(const [,a,z] of r.hits)assert(Math.abs(a.x+z.x+a.width-600)<1e-7);
 assert.deepEqual(r.audio,[[367,16717,22050,1],[410,18673,22050,1],[420,22932,22050,1],[480,16717,22050,1],[482,16238,22050,1]]);assert.deepEqual(r.blends,[372,373,374,375,376,377,378,379,380,381,382]);assert(r.cyan);assert.equal(r.silent.sourceCount,16232);assert.equal(r.silent.source,181);
 for(const part of ["manifest.json","actor.png","sound-188.wav"]){await p.route("**/stock-ikkaku-direction-u/"+part,x=>x.abort());assert(await p.evaluate(async()=>(await (await import(location.href)).loadOriginalIkkakuDirectionU())===null));await p.unroute("**/stock-ikkaku-direction-u/"+part);}
 console.log(JSON.stringify({frames:r.draws.length,hit:r.hits.map(x=>x[0]),audio:r.audio,blend:r.blends,silent:r.silent,cyan:r.cyan,missing:3}));}finally{await b.close();}
