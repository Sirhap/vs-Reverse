import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const get=async()=>{const q=await b.newPage({serviceWorkers:"block"});await q.goto(new URL("core/original-stock-sasuke-wankai.mjs",root).href);return q;},page=await get();
 const r=await page.evaluate(async()=>{
  const {loadOriginalSasukeWankai:load,isOriginalSasukeWankai:is}=await import(location.href),{enterSasukeWankai:enter,stepSasukeWankai:step}=await import("./stock-sasuke-wankai.mjs"),p=await load();if(!is(p))throw Error("source");
  const m=await(await fetch("../assets/stock-sasuke-wankai/manifest.json")).json(),img=await createImageBitmap(await(await fetch("../assets/stock-sasuke-wankai/actor.png")).blob()),mk=()=>new OffscreenCanvas(400,300).getContext("2d",{willReadFrequently:true}),a=mk(),b=mk();
  let paints=0,effects=0;const clocks=[],pcm=[1059,1062].map(f=>{const q=p.soundAt(f);return [q.pcm.length,q.pcm.sampleRate,q.pcm.numberOfChannels,q.loops];});
  for(const d of [-1,1]){
   for(let f=1031;f<=1171;f++){
    a.imageSmoothingEnabled=b.imageSmoothingEnabled=false;a.clearRect(0,0,400,300);b.clearRect(0,0,400,300);p.draw(a,f,200,200,d);
    const layers=m.frames[f-1031];for(const [id,[sx,, ,sy,x,y]] of layers){const z=m.cells[id];b.save();b.translate(200,200);b.scale(d,1);b.translate((-11+x)/20,(-454+y*65582/65536)/20);b.scale(sx/65536,sy*65582/65536**2);b.drawImage(img,...z.crop,z.left/20,z.top/20,z.width,z.height);b.restore();}
    const actual=a.getImageData(0,0,400,300).data,ref=b.getImageData(0,0,400,300).data;if(!actual.some((v,i)=>i%4===3&&v)||!actual.every((v,i)=>Math.abs(v-ref[i])<=1))throw Error("source geometry "+f);paints++;if(layers.length===2)effects++;
   }
   const actor={id:"sasuke",alive:true,grounded:true,active:"move",pose:"idle",actionState:0,qi:300,x:200,y:200,facing:d},input={attack:true,jump:true};
   let s=enter(p,actor,input);if(!s||s.qi!==0||s.allowBeHit||enter(p,{...actor,qi:299},input)||enter(p,actor,{...input,up:true}))throw Error("transform grant");
   const events=[],freeze=[];for(let i=0;i<141&&s.pose==="wankai";i++){if(s.casterOnly)freeze.push(s.frame);if(step(p,s,{animation:true,paused:true})!==s)throw Error("pause");s=step(p,s,{animation:true,worldRan:!s.casterOnly});if(s.event)events.push([s.frame,s.event]);}
   clocks.push({last:s.frame,pose:s.pose,events,freeze:freeze.length});
  }
  p.dispose();if(is(p)||p.draw(a,1031,0,0,1))throw Error("dispose");img.close();return {paints,effects,pcm,clocks};
 });
 assert.equal(r.paints,282);assert(r.effects>200);assert.deepEqual(r.pcm,[[17280,44100,2,1],[27665,22050,1,4]]);
 for(const c of r.clocks){assert.equal(c.last,1171);assert.equal(c.pose,"transfer-boundary");assert.equal(c.freeze,137);assert.deepEqual(c.events.map(e=>e[0]),[1034,1059,1060,1062,1119,1133,1171]);assert.deepEqual(c.events.at(-1)[1],{type:"do-wankai",outerFrame:3,actorSymbol:966});}
 for(const path of ["manifest.json","actor.png","sound-115.wav","sound-517.wav"]){const q=await get();await q.route(new URL("assets/stock-sasuke-wankai/"+path,root).href,r=>r.abort());assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeWankai()),null,path);await q.close();}
 console.log(JSON.stringify(r));
}finally{await b.close();}
