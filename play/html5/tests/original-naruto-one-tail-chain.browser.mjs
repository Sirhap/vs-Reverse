import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{for(const bad of [null,"manifest.json","move.png","naruto-j-swing.wav","sound-84.wav","sound-115.wav","abort"]){
 const p=await b.newPage({serviceWorkers:"block"});if(bad&&bad!=="abort")await p.route("**/"+bad,r=>r.abort());
 await p.goto(new URL("core/original-naruto-j-chain.mjs",process.env.BVN_PREVIEW_URL).href);
 const z=await p.evaluate(async abort=>{
  const m=await import("./original-naruto-j-chain.mjs"),s=new AbortController();if(abort)s.abort();
  const pack=await m.loadOriginalNarutoOneTailChain({signal:s.signal});if(!pack)return null;
  const can=new OffscreenCanvas(220,210),ctx=can.getContext("2d",{willReadFrequently:true}),frames=[],hits=[],sounds=[],images=new Set();
  const own=m.isOriginalNarutoOneTailChain(pack)&&!m.isOriginalNarutoJChain(pack)&&!m.isOriginalNarutoOneTailChain({...pack});
  for(let f=150;f<=220;f++){
   if(!pack.frame(f))continue;const row=pack.frame(f);frames.push(f);if(row.hit)hits.push([f,row.hit.vo.id,row.hit.vo.power,row.hit.vo.hitType,row.hit.vo.hity]);
   for(const d of [1,-1]){ctx.clearRect(0,0,220,210);if(!pack.draw(ctx,f,110,140,d))throw Error("missing original cel");const a=ctx.getImageData(0,0,220,210).data;
    if(!a.some((v,i)=>i%4===3&&v))throw Error("blank source");images.add(a.reduce((h,x)=>(h*31+x)|0,0));}
   for(const a of pack.sounds(f)){const l=a.getChannelData(0);if(!l.some(v=>Math.abs(v)>.01))throw Error("silent cue");sounds.push([f,a.length,a.numberOfChannels]);}
  }
  const [,voice]=pack.sounds(173),l=voice.getChannelData(0),i=l.findIndex(v=>Math.abs(v)>.1),ratio=voice.getChannelData(1)[i]/l[i];
  pack.dispose();return {own,frames,images:images.size,hits,sounds,ratio,disposed:!pack.frame(155)&&!pack.sounds(155).length};
 },bad==="abort");if(bad)assert.equal(z,null);else{
  assert(z.own&&z.disposed&&z.images>=25&&z.frames.length===65&&[169,170,198,199,220].every(f=>!z.frames.includes(f)));assert.deepEqual(z.hits,[[157,"k1",20,1,0],[158,"k1",20,1,0],[177,"k2",60,3,0],[178,"k2",60,3,0],[208,"k3",60,6,-7],[209,"k3",60,6,-7]]);
  assert.deepEqual(z.sounds,[[155,8064,1],[173,6814,2],[173,8261,2],[206,6814,2],[206,8261,2]]);assert(Math.abs(z.ratio-20665/20369)<1e-5);console.log(JSON.stringify(z));
 }await p.close();}
}finally{await b.close();}
