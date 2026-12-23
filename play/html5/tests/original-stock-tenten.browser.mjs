import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-tenten.mjs",root).href);
 const result=await page.evaluate(async()=>{
  const {loadOriginalTenten:load,isOriginalTenten:owns}=await import(location.href),p=await load();
  if(!owns(p)||owns({...p}))throw Error("Tenten owner");
  const m=await(await fetch("../assets/stock-tenten/manifest.json")).json(),seen=new Set(),shots=[],sounds=[];
  document.body.innerHTML='<canvas width="800" height="600"></canvas>';
  const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
  const c=document.createElement("canvas");c.width=400;c.height=300;const raw=c.getContext("2d",{willReadFrequently:true});
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),x=>x.toString(16).padStart(2,"0")).join("");
  let args;const real=ctx.drawImage.bind(ctx);ctx.drawImage=(...a)=>{args=a;real(...a);};
  async function cell(id){
   if(!ctx.getImageData(245,200,300,200).data.some((v,i)=>i%4===3&&v))throw Error("blank #"+id);
   if(seen.has(id))return;const [im,sx,sy,w,h]=args;raw.clearRect(0,0,400,300);raw.drawImage(im,sx,sy,w,h,0,0,w,h);
   if(await hash(raw.getImageData(0,0,w,h).data.filter((_,i)=>i%4===3))!==m.cells[id][6])throw Error("pixel #"+id);seen.add(id);
  }
  for(let f=2;f<=117;f++){
   ctx.clearRect(0,0,800,600);if(!p.drawActor(ctx,f,400,330,f%2?1:-1))throw Error("missing "+f);await cell(m.actor[f][0]);
   if(p.spawn(f))shots.push([f,p.spawn(f).kind,p.spawn(f).dx,p.spawn(f).dy]);
   if(p.sound(f)){const s=p.sound(f),oc=new OfflineAudioContext(1,s.length,s.sampleRate),source=oc.createBufferSource();source.buffer=s;source.connect(oc.destination);source.start();
    if(!(await oc.startRendering()).getChannelData(0).some(v=>Math.abs(v)>.01))throw Error("inaudible");sounds.push([f,s.length]);}
  }
  for(const role of ["small","big"]){const im=p.face(role);raw.clearRect(0,0,400,300);raw.drawImage(im,0,0);
   if(await hash(raw.getImageData(0,0,im.width,im.height).data.filter((_,i)=>i%4===3))!==m.faces[role].alpha)throw Error("face");}
  for(const kind of ["atm1","atm2"]){const b=p.bullet(kind);
   for(const [i,id] of b.poses.entries()){ctx.clearRect(0,0,800,600);const v=p.drawBullet(ctx,kind,i+1,400,320,-1);if(v!==(id!=null))throw Error("bullet frame");if(v)await cell(id);}}
  const [a,b]=[p.bullet("atm1"),p.bullet("atm2")].map(s=>[s.loop,s.hit,s.remove,s.box]);
  p.dispose();if(owns(p)||p.sound(18)||p.face("small")||p.bullet("atm1")||p.drawActor(ctx,2,40,80,1))throw Error("retired");
  return {cells:seen.size,shots,sounds,a,b};
 });
 assert.equal(result.cells,13);assert.deepEqual(result.shots,[[40,"atm1",13,-31],[46,"atm1",13,-37],[52,"atm1",13,-27],[58,"atm1",13,-35],[64,"atm1",13,-28],[78,"atm2",6.95,-45.7]]);
 assert.deepEqual(result.sounds,[[18,6888],[40,2352],[46,2352],[52,2352],[58,2352],[64,2352],[78,6216]]);
 assert.deepEqual(result.a,[4,5,9,[1.45,-2.5,29936/65536*1319/20,29936/65536*810/20]]);
 assert.deepEqual(result.b,[3,7,11,[0,0,46,45]]);
 for(const file of ["actor.png","sound-17.wav"]){
  await page.route("**/stock-tenten/"+file,r=>r.fulfill({status:200,contentType:file.endsWith("wav")?"audio/wav":"image/png",body:"corrupted"}));
  assert(await page.evaluate(async()=>!(await(await import(location.href)).loadOriginalTenten())));await page.unroute("**/stock-tenten/"+file);
 }
 console.log("Tenten: 116 root frames, detached sprites 16/31, 13 original pixel cells, 2 portraits, 7 audible cues, damaged assets refused.",result);
}finally{await browser.close();}
