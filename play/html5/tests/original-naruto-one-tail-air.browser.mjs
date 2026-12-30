import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const kind of ["j","u"])for(const bad of [null,"manifest.json","move.png",...(kind==="j"?["naruto-j-swing.wav"]:["sound-75.wav","sound-84.wav"]),"tamper","abort"]){
  const p=await b.newPage({serviceWorkers:"block"});
  if(bad==="tamper")await p.route("**/naruto-one-tail-air-"+kind+"/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));
  else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
  await p.goto(new URL("core/original-naruto-one-tail-air.mjs",process.env.BVN_PREVIEW_URL).href);
  const r=await p.evaluate(async ({kind,abort})=>{
   const m=await import("./original-naruto-one-tail-air.mjs"),ctl=new AbortController();if(abort)ctl.abort();
   const j=kind==="j",loader=j?m.loadOriginalNarutoOneTailAirJ:m.loadOriginalNarutoOneTailAirU,valid=j?m.isOriginalNarutoOneTailAirJ:m.isOriginalNarutoOneTailAirU,p=await loader({signal:ctl.signal});if(!p)return null;
   const first=j?90:106,last=j?100:125,ctx=new OffscreenCanvas(440,310).getContext("2d",{willReadFrequently:true}),bodies=[],hits=[],cues=[],counts=[];
   for(const d of [1,-1]){const set=new Set();for(let f=first;f<=last;f++){ctx.clearRect(0,0,440,310);if(!p.draw(ctx,f,220,250,d))throw Error("missing original art");const a=ctx.getImageData(0,0,440,310).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank");set.add(a.reduce((h,x)=>(h*31+x)|0,0));}counts.push(set.size);}
   for(let f=first;f<=last;f++){const row=p.frame(f);if(row.body)bodies.push(f);if(row.hit)hits.push([f,row.hit.vo,row.hit.rect]);const s=p.sound(f);if(s)cues.push([f,s.length,s.sampleRate,s.numberOfChannels]);}
   const load=async(path,ch,rate)=>new OfflineAudioContext(ch,1,rate).decodeAudioData(await fetch("../assets/"+path).then(r=>r.arrayBuffer()));
   let error=0,tint=0;
   if(j){const raw=await load("effects/naruto-j-swing.wav",1,44100),src=raw.getChannelData(0),dst=p.sound(92).getChannelData(0);for(let n=0;n<dst.length;n++)error=Math.max(error,Math.abs(dst[n]-src[n]));}
   else{
    const raw=await load("naruto-zhao3/sound-84.wav",2,22050),a=p.sound(108);for(let c=0;c<2;c++)for(let n=0;n<a.length;n++)error=Math.max(error,Math.abs(a.getChannelData(c)[n]-raw.getChannelData(c)[n]));
    const mono=await load("naruto-down-j/sound-75.wav",1,11025),s=mono.getChannelData(0),stereo=p.sound(109);for(let c=0;c<2;c++)for(let n=0;n<s.length;n++)error=Math.max(error,Math.abs(stereo.getChannelData(c)[n]-s[n]*[16532,15646][c]/32768*Math.max(0,1-n*4/33366)));
    ctx.clearRect(0,0,440,310);p.draw(ctx,112,220,250,1);const std=ctx.getImageData(0,0,440,310).data;ctx.clearRect(0,0,440,310);p.draw(ctx,112,220,250,1,{shadowed:true});const red=ctx.getImageData(0,0,440,310).data;
    for(let i=0;i<red.length;i+=4)if(red[i+3]===255&&std[i+3]===255){if(red[i]!==255||red[i+1]!==std[i+1]||red[i+2]!==std[i+2])throw Error("red source difference");tint++;}
   }
   const own=valid(p)&&!valid({...p})&&!(j?m.isOriginalNarutoOneTailAirU:m.isOriginalNarutoOneTailAirJ)(p),deny=!p.frame(first-1)&&!p.frame(last+1);p.dispose();return {counts,bodies,hits,cues,own,deny,error,tint,dead:!p.frame(first)&&!p.sound(j?92:108)};
  },{kind,abort:bad==="abort"});
  if(bad)assert.equal(r,null);
  else{
   const j=kind==="j",first=j?90:106,last=j?100:125;
   assert(r.own&&r.deny&&r.dead&&r.error<1e-7);assert.deepEqual(r.counts,j?[6,6]:[5,5]);assert.deepEqual(r.bodies,Array.from({length:last-first+1},(_,i)=>first+i));
   assert.deepEqual(r.hits.map(([f,v])=>[f,v.power,v.hitType,v.hitx,v.hity,v.hurtTime,v.hurtType]),j?Array.from({length:3},(_,i)=>[94+i,60,2,3,6,300,0]):Array.from({length:14},(_,i)=>[112+i,80,3,3,5,400,0]));
   assert.equal(r.hits[0][2].x,j?24.45:-15.45);assert.deepEqual(r.cues,j?[[92,5286,44100,1]]:[[108,8064,22050,2],[109,9792,11025,2]]);if(!j)assert(r.tint>0);console.log(JSON.stringify({kind,...r}));
  }
  await p.close();
 }
}finally{await b.close();}
