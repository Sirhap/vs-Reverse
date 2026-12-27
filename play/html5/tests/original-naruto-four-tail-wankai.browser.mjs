import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","bsface4.png","super.wav","sound-736.wav","tamper","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});
 if(bad==="tamper")await p.route("**/naruto-four-tail-wankai/manifest.json",r=>r.fulfill({status:200,contentType:"application/json",body:"{}"}));
 else if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-four-tail-wankai.mjs",process.env.BVN_PREVIEW_URL).href);
 const result=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-four-tail-wankai.mjs"),ctl=new AbortController();if(abort)ctl.abort();
  const v=await m.loadOriginalNarutoFourTailWankai({signal:ctl.signal});if(!v)return null;
  const ctx=new OffscreenCanvas(580,390).getContext("2d",{willReadFrequently:true}),counts=[],sets=[];
  for(const [s,lo,hi] of [[1302,1096,1124],[1858,1025,1085]]){
   const unique=new Set();let count=0;for(const d of [-1,1])for(let n=lo;n<=hi;n++){ctx.clearRect(0,0,580,390);if(!v.draw(ctx,s,n,290,295,d))throw Error("missing source frame");
    const a=ctx.getImageData(0,0,580,390).data;if(!a.some((x,i)=>i%4===3&&x))throw Error("blank actor");unique.add(a.reduce((h,x)=>(h*31+x)|0,0));count++;}
   if(v.draw(ctx,s,lo-1,0,0,1)||v.draw(ctx,s,hi+1,0,0,1))throw Error("unsupported root admitted");counts.push(count);sets.push(unique.size);
  }
  const a=v.sounds(1302,1096),b=v.sounds(1858,1025),pcm=[...a,...b].map(z=>[z.length,z.sampleRate,z.numberOfChannels]);
  const before=a[1].getChannelData(0),end=b[0].getChannelData(0),right=b[0].getChannelData(1),intervals=[[1000,29000],[38000,40000],[46500,48400]],gains=[];
  for(const [lo,hi] of intervals){const ix=before.findIndex((x,i)=>i>=lo&&i<hi&&Math.abs(x)>.02);if(ix<0)throw Error("no source sample");const g=end[ix]/before[ix],expected=1-Math.max(0,Math.min(1,(2*ix-60863)/(97582-60863)));
   if(Math.abs(g-expected)>1e-5||end[ix]!==right[ix])throw Error("bad source envelope");gains.push(g);}
  const own=m.isOriginalNarutoFourTailWankai(v)&&!m.isOriginalNarutoFourTailWankai({...v}),face=[v.face.width,v.face.height];v.dispose();
  return {counts,sets,pcm,gains,own,face,disposed:!v.draw(ctx,1858,1025,0,0,1)&&v.sounds(1302,1096).length===0};
 },bad==="abort");
 if(bad)assert.equal(result,null);else{assert(result.own&&result.disposed&&result.sets.every(n=>n>=15));assert.deepEqual(result.face,[169,120]);assert.deepEqual(result.counts,[58,122]);assert.deepEqual(result.pcm,[[29952,22050,1],[85114,22050,1],[48539,22050,2]]);console.log(JSON.stringify(result));}await p.close();
}}finally{await b.close();}
