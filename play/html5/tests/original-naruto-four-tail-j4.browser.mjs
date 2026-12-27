import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","sound-1433.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-j4/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));
 else if(bad&&bad!=="abort")await p.route("**/naruto-four-tail-j4/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-j4.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-four-tail-j4.mjs"),ctl=new AbortController();if(abort)ctl.abort();const v=await m.loadOriginalNarutoFourTailJ4({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(340,240).getContext("2d",{willReadFrequently:true}),variety=[],hits=[],spawn=[];
  for(const [lo,hi,child] of [[200,233,false],[1,17,true]]){const images=new Set();for(const d of [1,-1])for(let n=lo;n<=hi;n++){
   ctx.clearRect(0,0,340,240);const row=child?v.child(n):v.frame(n);
   if(!(child?v.drawChild(ctx,n,170,120,d):v.draw(ctx,n,170,120,d)))throw Error("missing source");
   const a=ctx.getImageData(0,0,340,240).data,visible=a.some((x,i)=>i%4===3&&x);
   if(visible===Boolean(child&&n>=13))throw Error("unexpectedly blank");
   images.add(a.reduce((h,x)=>(h*31+x)|0,0));if(d===1&&row.hit)hits.push([n,row.hit]);if(d===1&&row.spawn)spawn.push(row.spawn);
  }variety.push(images.size);}
  const sound=v.sound(201),left=sound.getChannelData(0),right=sound.getChannelData(1),i=left.findIndex(x=>Math.abs(x)>.01);const pcm=[sound.length,sound.sampleRate,sound.numberOfChannels],ratio=right[i]/left[i],own=m.isOriginalNarutoFourTailJ4(v)&&!m.isOriginalNarutoFourTailJ4({...v});
  if(v.frame(199)||v.frame(234)||v.child(18)||v.sound(202))throw Error("false source");v.dispose();
  return {variety,hits,spawn,pcm,ratio,own,dead:!v.frame(201)&&!v.child(1)};
 },bad==="abort");if(bad)assert.equal(r,null);else{assert(r.own&&r.dead);assert(r.variety.every(n=>n>=10));assert.deepEqual(r.hits.map(v=>v[0]),[1,2,3]);assert.deepEqual(r.hits[0][1].vo,{id:"k3",power:80,hitType:6,hitx:-7,hity:-7,hurtTime:600,hurtType:0,isBreakDef:false});assert.deepEqual(r.spawn,[{symbol:1460,initY:-66.25,initX:0,end:16}]);assert.deepEqual(r.pcm,[9216,11025,2]);assert(Math.abs(r.ratio-16236/15941)<1e-5);console.log(JSON.stringify(r));}await p.close();
}}finally{await b.close();}
