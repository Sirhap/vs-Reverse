import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-minato-assist.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-minato-assist.mjs"),g=await M.loadOriginalMinatoAssist();
  if(!M.isOriginalMinatoAssist(g)||M.isOriginalMinatoAssist({...g}))throw Error("Minato source admission");
  const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),n=>n.toString(16).padStart(2,"0")).join("");
  const c=document.createElement("canvas");c.width=800;c.height=600;document.body.replaceChildren(c);const x=c.getContext("2d",{willReadFrequently:true});
  const alpha=()=>{const px=x.getImageData(0,0,800,600).data,a=new Uint8Array(800*600);for(let i=0;i<a.length;i++)a[i]=px[i*4+3];return a;};
  const marks={},pictures=[],voices=[];
  for(let f=1;f<=181;f++){
   if(g.marker(f))(marks[g.marker(f).id]??=[]).push(f);
   const s=g.sound(f);if(s)voices.push([f,s.length,s.sampleRate,s.numberOfChannels,s.getChannelData(0).some(n=>Math.abs(n)>.005)]);
  }
  for(const f of [2,35,75,141]){
   x.clearRect(0,0,800,600);if(!g.drawActor(x,f,400,350,1))throw Error("forward");
   const a=alpha();x.clearRect(0,0,800,600);g.drawActor(x,f,400,350,-1);const b=alpha();
   let mismatch=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i+799-2*(i%800)])mismatch++;
   pictures.push([f,await digest(a),mismatch]);
  }
  const face=[g.face("small").width,g.face("big").width],bad=[g.drawActor(x,171,0,0,1),g.drawActor(x,75,NaN,100,1),g.drawActor(x,141,100,100,0)];
  const frame=g.marker(35);g.dispose();if(g.marker(35)||g.sound(35)||g.face("small")||g.drawActor(x,35,400,350,1)||M.isOriginalMinatoAssist(g))throw Error("disposed media not revoked");
  return {pictures,marks,voices,frame,face,bad};
 });
 const range=(l,r)=>Array.from({length:r-l+1},(_,i)=>i+l);
 assert.deepEqual(result.marks,{atm1:range(158,163),atm2:[35,36],atm3:[104,105],atm4:[75,76,77],atm5:range(139,157)});
 assert(Math.abs(result.frame.x+46.65)<1e-9&&Math.abs(result.frame.y+56.3)<1e-9);
 assert.deepEqual(result.face,[50,245]);assert.deepEqual(result.bad,[false,false,false]);
 assert.deepEqual(result.voices,[[2,9939],[35,8064],[64,7933],[75,4130],[93,7933],[104,4130],[128,7933],[141,16511]].map(v=>[...v,11025,1,true]));
 // Full 800x600 root alpha from FFDec static render before atlas crop, not dimensions or a copied runtime hash.
 assert.deepEqual(result.pictures,[[2,"dd8bacdd62a4a70dfc490524eab16c3c4e39ff6cb13a59205cc1deb9b9dd9d59",0],
  [35,"096d708bc07b8de40b99351fbe0fda427d6bcccf6ffc9affc666684d45343221",0],[75,"e26dc71b6e8e9115291b6c3a02ea0028b3e6083a6789ad4c813530f8a762a83f",0],
  [141,"1b41def2f573369dc5b55797e135bc67fa9d148229f78d24aa9d8f6ad319b793",0]]);
 for(const name of ["manifest.json","actor.png","minato.png","minato-b.png",...[4,18,26,31,50].map(i=>"sound-"+i+".wav")]){
  const path="**/assets/stock-minato-assist/"+name;let requests=0;
  await p.route(path,r=>{requests++;return r.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-minato-assist.mjs")).loadOriginalMinatoAssist())),name);
  assert(requests>0);await p.unroute(path);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log(JSON.stringify(result));
}finally{await browser.close();}
