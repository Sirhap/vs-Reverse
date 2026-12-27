import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-chad.mjs"),a=await m.loadOriginalChadThrow2();if(!m.isOriginalChadThrow2(a)||m.isOriginalChadThrow2({...a}))throw Error("identity");
  const c=document.createElement("canvas");c.width=500;c.height=400;const ctx=c.getContext("2d",{willReadFrequently:true}),renders=[];
  for(const f of [530,535,539,541,543]){
   const render=d=>{ctx.clearRect(0,0,500,400);if(!a.draw(ctx,f,250,250,d))throw Error("draw");return ctx.getImageData(0,0,500,400).data;};
   const x=render(1),y=render(-1);let ink=0,diff=0;for(let i=0;i<500*400;i++){if(x[i*4+3])ink++;if(x[i*4+3]!==y[(i+499-2*(i%500))*4+3])diff++;}renders.push([f,ink,diff]);
  }
  const bodies=[],hits=[];for(let f=529;f<=549;f++){
   const b=a.bodyArea(f,250,300,1),h=a.attackArea(f,250,300,1),z=a.attackArea(f,250,300,-1);
   if(b)bodies.push([f,b]);if(h){if(Math.abs(h.x+z.x+h.width-500)>1e-7||h.y!==z.y)throw Error("mirror");hits.push([f,h]);}
  }
  const cues=[535,536].map(f=>{const q=a.sound(f);return [f,q.length,q.sampleRate,q.numberOfChannels,q.getChannelData(0).some(x=>Math.abs(x)>.01)];});
  a.dispose();return {renders,bodies,hits,cues,revoked:!m.isOriginalChadThrow2(a)&&!a.bodyArea(530,250,300,1)&&!a.sound(535)};
 });
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
 assert.deepEqual(r.hits.map(v=>v[0]),[531,532,536,537]);assert.deepEqual(r.bodies.map(v=>v[0]),Array.from({length:19},(_,i)=>530+i));
 for(const [f,h]of r.hits){near(h.x,250.2);near(h.y,f<536?251.45:236.95);near(h.width,1319/20*37339/65536);near(h.height,810/20*(f<536?62234:95632)/65536);}
 assert(r.renders.every(([,ink,diff])=>ink>100&&diff<=5));assert(r.revoked);assert.deepEqual(r.cues,[[535,8064,44100,1,true],[536,8261,22050,2,true]]);
 for(const path of ["stock-chad-throw2/manifest.json","stock-chad-throw2/actor.png","stock-chad-j234/sound-56.wav","stock-chad-j234/sound-57.wav"]){const pattern="**/assets/"+path;let n=0;await p.route(pattern,r=>{n++;return r.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadThrow2())),path);assert(n);await p.unroute(pattern);}
 assert.deepEqual(errors,[]);console.log(JSON.stringify({renders:r.renders,first:r.hits[0],last:r.hits.at(-1),active:r.hits.map(v=>v[0]),bodies:r.bodies.length,cues:r.cues,missing:4}));
}finally{await b.close();}
