import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const get=async()=>{const q=await b.newPage({serviceWorkers:"block"});await q.goto(new URL("core/original-stock-sasuke-super-entry.mjs",root).href);return q;},page=await get();
 const r=await page.evaluate(async()=>{
  const {loadOriginalSasukeSuperEntry:load,isOriginalSasukeSuperEntry:is}=await import(location.href),s=await load();if(!is(s))throw Error("source");
  const m=await(await fetch("../assets/stock-sasuke-super-entry/manifest.json")).json(),img=await createImageBitmap(await(await fetch("../assets/stock-sasuke-super-entry/actor.png")).blob()),mk=()=>new OffscreenCanvas(400,280).getContext("2d",{willReadFrequently:true}),a=mk(),b=mk(),body=[],hits=[];
  let paints=0;
  for(const d of [-1,1])for(let f=653;f<=683;f++){
   const c=m.cells[m.frames[f-653]];a.clearRect(0,0,400,280);b.clearRect(0,0,400,280);a.imageSmoothingEnabled=b.imageSmoothingEnabled=false;s.draw(a,f,200,160,d);
   b.save();b.translate(200,160);b.scale(d,1);b.drawImage(img,...c.crop,c.x,c.y,c.width,c.height);b.restore();
   const px=a.getImageData(0,0,400,280).data,q=b.getImageData(0,0,400,280).data;if(!px.some((v,i)=>i%4===3&&v)||!px.every((v,i)=>v===q[i]))throw Error("source art "+f);paints++;
   if(s.area(f,200,160,d,"bdmn")&&d===1)body.push(f);
   const h=s.area(f,200,160,d,"cbs1atm");if(h){
    const x=200+d*(-205)/20,r=200+d*(-205+111927*810/65536)/20,top=160+(-454+(617-99116*1319/65536)*65582/65536)/20;
    if(Math.abs(h.x-Math.min(x,r))>1e-9||Math.abs(h.y-top)>1e-9||Math.abs(h.width-Math.abs(x-r))>1e-9||Math.abs(h.height-99116*1319/65536*65582/65536/20)>1e-9)throw Error("source attack rectangle");if(d===1)hits.push(f);
   }
  }
  const pcm=s.soundsAt(667).map(v=>[v.length,v.sampleRate,v.numberOfChannels]);if(s.draw(a,684,200,160,1))throw Error("unverified successful branch admitted");s.dispose();if(is(s)||s.soundsAt(667).length)throw Error("disposed source");img.close();return {paints,hits,body,pcm};
 });
 assert.equal(r.paints,62);assert.deepEqual(r.hits,[669,670,671]);assert.deepEqual(r.body,Array.from({length:17},(_,i)=>i+667));assert.deepEqual(r.pcm,[[31104,44100,2],[8261,22050,2]]);
 for(const path of ["manifest.json","actor.png","../stock-sasuke-up-u/sound-62.wav","../stock-sasuke-third-j/sound-118.wav"]){const q=await get();await q.route(new URL("assets/stock-sasuke-super-entry/"+path,root).href,r=>r.abort());assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeSuperEntry()),null,path);await q.close();}
 console.log(JSON.stringify(r));
}finally{await b.close();}
