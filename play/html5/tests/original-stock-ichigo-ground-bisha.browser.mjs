import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.route("**/ichigo-source-check",r=>r.fulfill({contentType:"text/html",body:"<canvas></canvas>"}));await page.goto(new URL("ichigo-source-check",url).href);
 async function load(fail=false){return page.evaluate(async fail=>{
  const {loadOriginalIchigoGroundBisha:load,isOriginalIchigoGroundBisha:is}=await import("./core/original-stock-ichigo-ground-bisha.mjs");
  const p=await load();if(!p)return null;if(fail){p.dispose();return true;}
  const c=document.createElement("canvas");c.width=700;c.height=400;const ctx=c.getContext("2d"),ink=()=>ctx.getImageData(0,0,700,400).data.some((v,i)=>i%4===3&&v>0);
  const verify=(method,opts)=>{ctx.clearRect(0,0,700,400);return [p[method](ctx,{x:350,y:230,...opts}),ink()];};
  let actor=0,missile=0;for(const facing of [-1,1]){
   for(let frame=486;frame<=599;frame++){if(!verify("drawActor",{facing,frame}).every(Boolean))throw Error("actor "+frame);actor++;}
   for(const [issuedAt,n] of [[519,9],[530,9],[551,45]])for(let frame=1;frame<=n;frame++){const pair=verify("drawMissile",{issuedAt,frame,facing});if(issuedAt===551&&frame===35){if(pair.some(Boolean))throw Error("source F35 blank loop");continue;}if(!pair.every(Boolean))throw Error("missile "+frame);missile++;}
  }
  const zero=verify("drawMissile",{issuedAt:551,frame:46,facing:1}),outside=verify("drawActor",{frame:600,facing:1});
  const shots=[519,530,551].map(f=>p.marker(f)),samples=[495,516,519,527,530,544,551].map(f=>{const a=p.cue(f);return [a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(v=>v!==0)];});
  const signed=is(p);p.dispose();return {actor,missile,zero,outside,shots,samples,signed,revoked:!is(p)&&!p.marker(519)&&!p.cue(530)};
 },fail);}
 const r=await load();assert(r?.signed&&r.revoked);assert.equal(r.actor,228);assert.equal(r.missile,124);assert.deepEqual(r.zero,[false,false]);assert.deepEqual(r.outside,[false,false]);
 assert.deepEqual(r.shots.map(s=>[s.id,s.matrix[3],s.matrix[4],s.matrix[5]]),[[107,65536,1229,-140],[107,-65536,1134,-415],[340,65536,1369,-335]]);
 assert.deepEqual(r.samples.map(a=>a[0]),[12647,12750,11291,12750,11291,22219,21629]);assert(r.samples.every(([,rate,ch,nonzero])=>rate===22050&&ch===1&&nonzero));
 const urls=["stock-ichigo-ground-bisha/face.png","kon-audio/kon-bisha.wav","stock-ichigo-ground-bisha/manifest.json","stock-ichigo-ground-bisha/actor.png","stock-ichigo-ground-bisha/sound-320.wav","stock-ichigo-ground-bisha/sound-329.wav","stock-ichigo-ground-bisha/sound-341.wav","stock-ichigo-down-j/sound-84.wav","stock-ichigo-ground-u/87.wav"];
 for(const file of urls)for(const bad of ["absent","corrupt"]){
  const pattern="**/assets/"+file;await page.route(pattern,async route=>{if(bad==="absent")return route.abort();const response=await route.fetch(),bytes=await response.body();bytes[bytes.length-1]^=1;return route.fulfill({response,body:bytes});});
  assert.equal(await load(true),null,file+" "+bad);await page.unroute(pattern);
 }
 console.log(JSON.stringify({...r,negative:urls.length*2}));
}finally{await b.close();}
