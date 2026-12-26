import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,...["manifest.json","move.png","bsface1.png","sound-493.wav"].map(s=>"naruto-up-bisha/"+s),"naruto-zhao3/sound-84.wav","naruto-down-j/sound-75.wav"]){
  const p=await b.newPage({serviceWorkers:"block"});if(bad)await p.route("**/assets/"+bad,r=>r.abort());await p.goto(new URL("core/original-naruto-up-bisha.mjs",base).href);
  const out=await p.evaluate(async()=>{
   const {loadOriginalNarutoUpBisha,isOriginalNarutoUpBisha}=await import("./original-naruto-up-bisha.mjs"),pack=await loadOriginalNarutoUpBisha();if(!pack)return null;
   const ctx=new OffscreenCanvas(520,300).getContext("2d",{willReadFrequently:true}),hashes={737:new Set(),518:new Set()},draws=[],hit=[],body=[],spawn=[],sounds=[],empty=[];
   for(const d of [1,-1])for(const [sym,first,last] of [[737,717,825],[518,1,72]])for(let n=first;n<=last;n++){
    const r=pack.frame(sym,n);ctx.clearRect(0,0,520,300);if(!pack.draw(ctx,sym,n,260,230,d))throw Error("Missing original frame");
    const pix=ctx.getImageData(0,0,520,300).data;let v=0,alpha=0;for(let k=3;k<pix.length;k+=4)if(pix[k]){alpha++;v=(v*31+k+pix[k-3])|0;}
    hashes[sym].add(v);draws.push(alpha);if(!alpha)empty.push([d,sym,n]);
    if(d!==1)continue;
    if(r.hit)hit.push([n,r.hit.vo.id,r.hit.vo.power,r.hit.vo.hitType,r.hit.vo.hity,r.hit.vo.hurtTime,r.hit.vo.checkDirect,r.hit.rect.width]);
    if(r.body)body.push(n);if(r.spawn)spawn.push([n,r.spawn.symbol,r.spawn.x,r.spawn.y]);
    for(const a of pack.sounds(sym,n))sounds.push([sym,n,a.length,a.sampleRate,a.numberOfChannels,a.getChannelData(0).some(x=>x!==0)]);
   }
   ctx.clearRect(0,0,520,300);ctx.drawImage(pack.face,0,0);const faceCount=ctx.getImageData(0,0,169,120).data.reduce((n,v,k)=>n+Number(k%4===3&&v>0),0);
   const clone=pack.sounds(518,3),right=clone[1].getChannelData(1),left=clone[1].getChannelData(0),pos=left.findIndex(x=>Math.abs(x)>.04),ratio=right[pos]/left[pos],silence=left.slice(8342).every(v=>v===0);
   const refused=!pack.frame(737,826)&&!pack.frame(518,73)&&!pack.frame(500,50)&&!isOriginalNarutoUpBisha({...pack});pack.dispose();
   return {draws:draws.length,empty,unique:[hashes[737].size,hashes[518].size],hit,body,spawn,sounds,ratio,silence,faceCount,refused,closed:!pack.frame(737,717)&&!isOriginalNarutoUpBisha(pack)};
  });
  if(bad)assert.equal(out,null);else{
   console.log(JSON.stringify(out));assert.equal(out.draws,362);assert.deepEqual(out.empty,[1,-1].flatMap(d=>Array.from({length:10},(_,i)=>[d,518,63+i])));assert(out.unique[0]>3&&out.unique[1]>20&&out.faceCount>5000&&out.refused&&out.closed);
   assert.deepEqual(out.body,[717,718,...Array.from({length:37},(_,i)=>789+i)]);assert.deepEqual(out.spawn.map(v=>v.slice(0,2)),[791,792,793,794].map(n=>[n,518]));assert(out.spawn.every(r=>r[2]===55.9&&r[3]<-30));
   assert.deepEqual(out.hit.map(v=>v.slice(0,7)),Array.from({length:42},(_,i)=>i<38?[i+8,"sbs",30,2,2,800,false]:[i+8,"sbs2",30,1,0,0,false]));assert(out.hit[0][7]>out.hit.at(-1)[7]);
   assert.deepEqual(out.sounds,[[737,719,55872,22050,1,true],...[3,8,12,16,20,25,30,35,39,43].flatMap(f=>[[518,f,8064,22050,2,true],[518,f,9792,11025,2,true]])]);
   assert(Math.abs(out.ratio-15646/16532)<1e-5&&out.silence);
  }await p.close();
 }
}finally{await b.close();}
