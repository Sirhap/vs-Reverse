import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
assert(["127.0.0.1","localhost"].includes(url.hostname));
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[];await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));await p.goto(new URL("core/original-stock-byakuya.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./original-stock-byakuya.mjs"),pack=await M.loadOriginalByakuyaChain(),j1=await M.loadOriginalByakuyaFirstJ();if(!M.isOriginalByakuyaChain(pack)||M.isOriginalByakuyaChain({...pack})||M.isOriginalByakuyaChain(j1))throw Error("ordinary signed chain");
  const frames=[...Array.from({length:18},(_,i)=>148+i),...Array.from({length:21},(_,i)=>168+i)],ctx=new OffscreenCanvas(250,200).getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx);let calls=[];ctx.drawImage=function(...a){let t=this.getTransform();calls.push([t.a,t.d]);return draw(...a);};
  const rows=[];
  for(const face of [-1,1])for(const f of frames){
   ctx.clearRect(0,0,250,200);calls=[];if(!pack.draw(ctx,f,125,130,face))throw Error("missing pose "+f);const px=ctx.getImageData(0,0,250,200).data;let ink=0;for(let i=3;i<px.length;i+=4)if(px[i])ink++;
   rows.push({face,f,ink,calls:[...calls],body:!!pack.bodyArea(f,500,570,face),hit:pack.attackArea(f,500,570,face),label:pack.attackLabel(f)});
  }
  const pcm=[];
  for(const f of [152,169,171]){
   const src=pack.sound(f),c=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=c.createBufferSource();node.buffer=src;node.connect(c.destination);node.start();const o=await c.startRendering();
   const audible=Array.from({length:o.numberOfChannels},(_,i)=>o.getChannelData(i).some(x=>Math.abs(x)>.005)).every(Boolean);let envelopes=true;
   if(f===171){const l=o.getChannelData(0),r=o.getChannelData(1);envelopes=l.some((x,i)=>x!==r[i])&&l.every((x,i)=>Math.abs(x*20665-r[i]*20369)<.004);}
   if(f===152&&!src.getChannelData(0).every((x,i)=>x===j1.sound(135).getChannelData(0)[i]))throw Error("shared signed #124 bytes differ");
   pcm.push([f,o.length,o.sampleRate,o.numberOfChannels,audible,envelopes]);
  }
  const blank=[147,166,167,189,1054].every(f=>!pack.draw(ctx,f,125,130,1)&&pack.attackArea(f,500,570,1)===null&&pack.attackLabel(f)===null);
  const onlyCues=frames.filter(f=>pack.sound(f));pack.dispose();j1.dispose();return {rows,pcm,blank,onlyCues,retired:!M.isOriginalByakuyaChain(pack)&&!pack.draw(ctx,153,125,130,1)&&pack.attackArea(153,500,570,1)===null&&pack.attackLabel(153)===null};
 });
 assert(out.blank&&out.retired&&out.rows.length===78&&out.rows.every(r=>r.ink>0&&r.body&&r.calls.length===1&&r.calls[0][0]===r.face&&r.calls[0][1]===1));
 assert.deepEqual(out.onlyCues,[152,169,171]);assert.deepEqual(out.pcm,[[152,8064,44100,1,true,true],[169,12672,44100,1,true,true],[171,8261,22050,2,true,true]]);
 for(const face of [-1,1]){
  const rs=out.rows.filter(r=>r.face===face&&r.hit);assert.deepEqual(rs.map(r=>[r.f,r.label]),[[153,"k2atm"],[154,"k2atm"],[171,"k3atm"],[172,"k3atm"]]);
  const expected={153:[face===1?486.45:446.80098419189454,507.35,66.74901580810553,64.20204162597656],154:[face===1?486.45:446.80098419189454,507.35,66.74901580810553,64.20204162597656],171:[face===1?492.4:447.7925598144531,497.35,59.80744018554685,71.34466552734375],172:[face===1?492.4:447.7925598144531,497.35,59.80744018554685,71.34466552734375]};for(const r of rs)assert(Object.values(r.hit).every((x,i)=>Math.abs(x-expected[r.f][i])<1e-7));
 }
 for(const [group,file] of [["chain","manifest.json"],["chain","actor.png"],["chain","sound-143.wav"],["chain","sound-146.wav"],["j1","sound-124.wav"]]){
   const path=`**/assets/stock-byakuya-${group}/${file}`;let blocked=0;await p.route(path,r=>{blocked++;return r.abort();});assert(await p.evaluate(async()=>!(await (await import("./original-stock-byakuya.mjs")).loadOriginalByakuyaChain())));assert(blocked>0);await p.unroute(path);
 }
 assert.deepEqual(external,[]);console.log(JSON.stringify({frames:out.rows.length,hit:out.rows.filter(r=>r.hit),pcm:out.pcm,blank:out.blank,retired:out.retired,missing:5}));
}finally{await b.close();}
