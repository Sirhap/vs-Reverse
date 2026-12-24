import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-continue-naruto.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const m=await import("./original-continue-naruto.mjs"),source=await m.loadOriginalContinueNaruto();if(!m.isOriginalContinueNaruto(source)||m.isOriginalContinueNaruto({...source}))throw Error("source defeat signature");
  const canvas=new OffscreenCanvas(130,130),ctx=canvas.getContext("2d");
  const draw=(idle,age)=>{ctx.clearRect(0,0,130,130);ctx.save();ctx.translate(65,100);if(!source.draw(ctx,{idle,age}))throw Error("source frame");ctx.restore();const a=ctx.getImageData(0,0,130,130).data;if(!a.some((v,i)=>i%4===3&&v))throw Error("empty source draw");let h=0;for(let i=0;i<a.length;i++)h=(h*31+a[i])|0;return h;};
  const frames=Array.from({length:21},(_,i)=>draw(false,i)),hold=draw(false,200),idle=Array.from({length:12},(_,i)=>draw(true,i));source.dispose();if(source.draw(ctx,{idle:false,age:0}))throw Error("disposed source reuse");return {frames,hold,idle};
 });
 assert.equal(new Set(out.frames).size,6);for(let i=0;i<20;i+=2)assert.equal(out.frames[i],out.frames[i+1]);assert.equal(out.frames[20],out.hold);assert(new Set(out.idle).size>2);
 await p.route("**/stock-continue-naruto/lose.png",r=>r.abort());assert(await p.evaluate(async()=>(await import("./original-continue-naruto.mjs")).loadOriginalContinueNaruto().then(v=>v===null)));
 console.log(JSON.stringify({frames:out.frames,stop:out.hold,idle:new Set(out.idle).size,missingRejected:true}));
}finally{await b.close();}
