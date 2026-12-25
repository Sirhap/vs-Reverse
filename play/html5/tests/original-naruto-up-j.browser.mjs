import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,"naruto-up-j/manifest.json","naruto-up-j/move.png","effects/naruto-j-swing.wav","naruto-zhao3/sound-84.wav","naruto-zhao3/sound-115.wav","naruto-down-j/sound-75.wav"]){
  const p=await b.newPage({serviceWorkers:"block"});if(bad)await p.route("**/assets/"+bad,r=>r.abort());
  await p.goto(new URL("core/original-naruto-up-j.mjs",base).href);
  const out=await p.evaluate(async()=>{
   const m=await import("./original-naruto-up-j.mjs"),pack=await m.loadOriginalNarutoUpJ();if(!pack)return null;
   const ctx=new OffscreenCanvas(250,220).getContext("2d",{willReadFrequently:true}),frames={},images={},hit=[],sound=[],body=[];
   for(const [symbol,a,z] of [[737,290,327],[236,1,35],[249,1,41]]){
    images[symbol]=[];frames[symbol]=0;
    for(let n=a;n<=z;n++){
     const row=pack.frame(symbol,n);if(!row)throw Error("Missing source cel");
     for(const d of [1,-1]){ctx.clearRect(0,0,250,220);if(!pack.draw(ctx,symbol,n,125,140,d))throw Error("Missing source draw");
      const data=ctx.getImageData(0,0,250,220).data,visible=data.some((v,i)=>i%4===3&&v);if(visible!==row.visible)throw Error("Unexpected cel alpha");
      if(d===1)images[symbol].push(data.reduce((h,v)=>(31*h+v)|0,0));}
     frames[symbol]++;if(row.body)body.push([symbol,n]);
     if(row.hit)hit.push([symbol,n,row.hit.vo.id,row.hit.vo.power,row.hit.vo.hitType,row.hit.vo.hitx,row.hit.vo.hity,row.hit.vo.hurtTime]);
     for(const s of pack.sounds(symbol,n))sound.push([symbol,n,s.length,s.sampleRate,s.numberOfChannels,s.getChannelData(0).some(v=>v!==0)]);
    }
   }
   const spawns=[pack.spawn(308,100,300,1),pack.spawn(308,100,300,-1),pack.spawn(313,100,300,1),pack.spawn(313,100,300,-1)];
   const envelope=pack.sounds(236,25)[0],lastSilent=envelope.getChannelData(0).subarray(8342).every(v=>v===0)&&envelope.getChannelData(1).subarray(8342).every(v=>v===0);
   const unique=Object.fromEntries(Object.entries(images).map(([k,v])=>[k,new Set(v).size]));
   const wrong=!pack.frame(737,328)&&!pack.frame(236,36)&&!pack.frame(249,42)&&!pack.spawn(309,100,300,1);
   pack.dispose();return {frames,unique,body:body.length,hit,sound,spawns,lastSilent,wrong,disposed:!m.isOriginalNarutoUpJ(pack)&&!pack.frame(737,290)};
  });
  if(bad)assert.equal(out,null);
  else{
   console.log(JSON.stringify(out));
   assert.deepEqual(out.frames,{737:38,236:35,249:41});assert.equal(out.body,38);
   assert.deepEqual(out.hit,[[737,297,"kj2",10,2,3,0,200],[737,298,"kj2",10,2,3,0,200],[737,303,"kj22",20,2,5,0,400],[737,304,"kj22",20,2,5,0,400],[236,7,"kj23",20,2,3,0,300],[236,8,"kj23",20,2,3,0,300],[236,14,"kj24",40,3,5,0,400],[236,15,"kj24",40,3,5,0,400],[249,15,"kj25",40,3,4,-7,500],[249,16,"kj25",40,3,4,-7,500],[249,17,"kj25",40,3,4,-7,500]]);
   assert.deepEqual(out.sound,[[737,296,7264,22050,2,true],[737,296,8064,44100,1,true],[737,303,8064,44100,1,true],[737,307,9792,11025,2,true],[737,312,9792,11025,2,true],[236,7,8064,44100,1,true],[236,14,7264,22050,2,true],[236,14,8261,22050,1,true],[236,25,9792,11025,2,true],[249,13,7264,22050,2,true],[249,15,8261,22050,1,true],[249,30,9792,11025,2,true]]);
   const expected=[[236,50.2,291,1],[236,148.5,291,-1],[249,1.2,285.1,1],[249,197.5,285.1,-1]];
   out.spawns.forEach((s,i)=>{const [symbol,x,y,d]=expected[i];assert.equal(s.symbol,symbol);assert.equal(s.frame,1);assert(Math.abs(s.x-x)<1e-8&&Math.abs(s.y-y)<1e-8&&s.d===d);});
   assert(out.lastSilent&&out.wrong&&out.disposed);
  }
  await p.close();
 }
}finally{await b.close();}
