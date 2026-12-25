import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const bad of [null,"naruto-down-u/manifest.json","naruto-down-u/move.png","naruto-zhao3/sound-84.wav","naruto-ground-u/swing.wav"]){
  const page=await b.newPage({serviceWorkers:"block"});if(bad)await page.route("**/assets/"+bad,r=>r.abort());
  await page.goto(new URL("core/original-naruto-down-u.mjs",base).href);
  const out=await page.evaluate(async()=>{
   const m=await import("./original-naruto-down-u.mjs"),p=await m.loadOriginalNarutoDownU();if(!p)return null;
   const ctx=new OffscreenCanvas(250,220).getContext("2d",{willReadFrequently:true}),actor=[],bullet=[],alpha=[];
   for(const group of [[430,460,false],[1,20,true]]){
    for(let n=group[0];n<=group[1];n++){
     const f=p.frame(n,group[2]);if(!f)throw Error("Missing native frame");
     for(const d of [1,-1]){
      ctx.clearRect(0,0,250,220);if(!p.draw(ctx,n,125,140,d,group[2]))throw Error("Rejected native paint");
      const data=ctx.getImageData(0,0,250,220).data,max=data.reduce((acc,v,i)=>i%4===3?Math.max(acc,v):acc,0);
      if(!group[2]&&!max||group[2]&&!!max!==f.visible)throw Error("Wrong native visibility");
      if(d===1)(group[2]?bullet:actor).push(data.reduce((x,v)=>(31*x+v)|0,0));
     }
     if(group[2])alpha.push(f.alpha);
    }
   }
   const out={actor:actor.length,actorUnique:new Set(actor).size,bullet:bullet.length,bulletUnique:new Set(bullet).size,alpha,spawn:[p.spawn(100,200,1),p.spawn(100,200,-1)],marker:[p.bulletArea(100,200,1),p.bulletArea(100,200,-1)],body:p.body,vo:p.hitVO,sounds:p.sounds.map(s=>[s.length,s.sampleRate,s.numberOfChannels,s.getChannelData(0).some(x=>x!==0)])};
   p.dispose();return {...out,disposed:!m.isOriginalNarutoDownU(p)&&!p.frame(430)&&!p.bulletArea(100,200,1)};
  });
  if(bad)assert.equal(out,null);else{
   console.log(JSON.stringify(out));assert.equal(out.actor,31);assert.equal(out.actorUnique,13);assert.equal(out.bullet,20);
   assert.deepEqual(out.alpha,[256,256,256,256,256,256,256,256,256,256,228,199,171,142,114,85,57,28,0,0]);
   assert(out.spawn.every((p,i)=>Math.abs(p.x-[115.85,82.85][i])<1e-8&&Math.abs(p.y-164.3)<1e-8));assert.deepEqual(out.sounds,[[8064,22050,2,true],[11291,22050,1,true]]);
   assert.equal(out.vo.id,"zh2");assert.equal(out.vo.power,20);assert.equal(out.vo.hitx,5);assert(Math.abs((out.marker[0].right-out.marker[0].left)-(out.marker[1].right-out.marker[1].left))<1e-8);assert(out.disposed);
  }
  await page.close();
 }
}finally{await b.close();}
