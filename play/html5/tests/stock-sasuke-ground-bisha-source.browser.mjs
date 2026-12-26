import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=async()=>{const q=await b.newPage({serviceWorkers:"block"});await q.goto(new URL("core/original-stock-sasuke-ground-bisha.mjs",root).href);return q;},p=await page();
 const out=await p.evaluate(async()=>{
  const {loadOriginalSasukeGroundBisha:load,isOriginalSasukeGroundBisha:is}=await import(location.href),s=await load();
  if(!is(s)||s.portrait().width!==169||s.portrait().height!==120)throw Error("wrong #3 cut-in");
  const dir="../assets/stock-sasuke-ground-bisha/",m=await(await fetch(dir+"manifest.json")).json(),original=await createImageBitmap(await(await fetch(dir+"bisha.png")).blob());
  const mk=()=>{const ctx=new OffscreenCanvas(440,320).getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;return ctx;},a=mk(),r=mk(),t=mk(),pixels=q=>q.getImageData(0,0,440,320).data;
  let paints=0,shadowInk=0;const cues=[],checks=[],attack=[],body=[],cels=new Set();
  for(const d of [-1,1])for(let f=538;f<=599;f++){
   a.clearRect(0,0,440,320);r.clearRect(0,0,440,320);if(!s.draw(a,f,220,180,d))throw Error("missing frame "+f);
   const sid=m.frames[f-538],z=m.cells[sid];r.save();r.translate(220,180);r.scale(d,1);r.drawImage(original,...z.crop,z.x,z.y,z.width,z.height);r.restore();
   const a0=pixels(a),r0=pixels(r);if(!a0.some((x,i)=>i%4===3&&x)||!a0.every((x,i)=>x===r0[i]))throw Error("mirrored source mismatch "+f);
   paints++;cels.add(sid);
   if(f===558){s.draw(t,f,220,180,d,{shadow:true});const v=pixels(t);for(let i=0;i<a0.length;i+=4)if(a0[i+3]){if(v[i]!==Math.min(255,a0[i]+28)||v[i+1]!==Math.min(255,a0[i+1]+99)||v[i+2]!==Math.min(255,a0[i+2]+207))throw Error("RGB ghost");shadowInk++;}t.clearRect(0,0,440,320);}
   if(s.area(f,220,180,d,"bdmn")&&d===1)body.push(f);
   const scanner=s.area(f,220,180,d,"bs10atm"),hit=s.area(f,220,180,d,"bsatm");if((scanner||hit)&&d===1)(scanner?checks:attack).push(f);
   for(const [rect,sx,dx] of [[scanner,47516,7],[hit,77608,262]])if(rect){const w=sx*1319/65536/20,l=(-11+dx)/20;
    if(Math.abs(rect.width-w)>1e-8||Math.abs(rect.x-(220+(d===1?l:-l-w)))>1e-8||Math.abs(rect.height-126667/65536*810/20*65582/65536)>1e-8)throw Error("original corners "+f);}
   const v=s.soundAt(f);if(v&&d===1)cues.push([f,v.sampleRate,v.length,v.numberOfChannels,v.getChannelData(0).some(x=>x!==0)]);
  }
  s.dispose();original.close();if(is(s)||s.portrait()||s.soundAt(575)||s.draw(a,575,0,0,1))throw Error("disposed pack");
  return {paints,cels:cels.size,shadowInk,cues,checks,attack,body};
 });
 const range=(a,z)=>Array.from({length:z-a+1},(_,i)=>a+i);
 assert.equal(out.paints,124);assert.equal(out.cels,22);assert(out.shadowInk>200);
 assert.deepEqual(out.cues,[[575,11025,6696,1,true],[578,22050,11291,1,true]]);
 assert.deepEqual(out.checks,range(558,574));assert.deepEqual(out.attack,range(577,585));assert.deepEqual(out.body,[...range(538,540),...range(559,599)]);
 for(const path of ["manifest.json","face.png","bisha.png","sound-285.wav","../stock-ichigo-ground-u/87.wav"]){
  const q=await page();await q.route(new URL("assets/stock-sasuke-ground-bisha/"+path,root).href,r=>r.abort());assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeGroundBisha()),null,path);await q.close();
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
