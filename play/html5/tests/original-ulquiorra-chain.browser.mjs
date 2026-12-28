import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-ulquiorra.mjs",url).href);
const r=await p.evaluate(async()=>{const m=await import("./original-stock-ulquiorra.mjs"),a=await m.loadOriginalUlquiorraChain();
 if(!m.isOriginalUlquiorraChain(a)||m.isOriginalUlquiorraChain({...a}))throw Error("source");
 const c=new OffscreenCanvas(800,600),ctx=c.getContext("2d",{willReadFrequently:true}),frames=[...Array.from({length:16},(_,i)=>133+i),...Array.from({length:20},(_,i)=>151+i)],hits=[],pixels=[],green=[];
 for(const f of frames){ctx.clearRect(0,0,800,600);if(!a.draw(ctx,f,400,300,1)||!a.bodyArea(f,400,300,1))throw Error("frame");const d=ctx.getImageData(0,0,800,600).data;let count=0,g=0;for(let i=0;i<d.length;i+=4){if(d[i+3])count++;if(d[i+3]&&d[i+1]>240&&d[i]<128&&d[i+2]<20)g++;}pixels.push(count);green.push([f,g]);const h=a.attackArea(f,400,300,1);if(h){const z=a.attackArea(f,400,300,-1);if(Math.abs(h.x+z.x+h.width-800)>1e-7)throw Error("mirror");hits.push([f,a.attackLabel(f),h]);}}
 const cues=[137,152].map(f=>{const q=a.sound(f);return [f,q.length,q.sampleRate,q.numberOfChannels]});a.dispose();return {hits,pixels,green,cues,revoked:!m.isOriginalUlquiorraChain(a)};
});assert(r.pixels.every(x=>x>100));assert.deepEqual(r.hits.map(h=>h.slice(0,2)),[[134,"k2atm"],[135,"k2atm"],[136,"k2atm"],[137,"k2atm"],[153,"k3atm"],[154,"k3atm"]]);assert(r.green.some(([f,g])=>f===153&&g>50));assert.deepEqual(r.cues,[[137,8064,44100,1],[152,8064,44100,1]]);assert(r.revoked);
for(const path of ["stock-ulquiorra-chain/manifest.json","stock-ulquiorra-chain/actor.png","stock-ulquiorra-j1/sound-40.wav"]){const pattern="**/assets/"+path;let n=0;await p.route(pattern,r=>{n++;return r.abort()});assert(await p.evaluate(async()=>!(await(await import("./original-stock-ulquiorra.mjs")).loadOriginalUlquiorraChain())),path);assert(n);await p.unroute(pattern);}
console.log(JSON.stringify({hits:r.hits,pixels:[Math.min(...r.pixels),Math.max(...r.pixels)],green:r.green.filter(x=>x[1]>50),cues:r.cues,missing:3}));
}finally{await b.close()}
