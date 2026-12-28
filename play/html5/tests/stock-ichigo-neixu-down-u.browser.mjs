import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-neixu.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const R=await import("./original-stock-ichigo-neixu.mjs"),J=await import("./stock-ichigo-neixu-down-u.mjs"),p=await R.loadOriginalIchigoNeixuDownU();if(!R.isOriginalIchigoNeixuDownU(p)||R.isOriginalIchigoNeixuDownU({...p}))throw Error("signature");
  const ctx=new OffscreenCanvas(800,600).getContext("2d"),draws=[],receipts=[];
  for(const facing of [-1,1]){
   const a={id:"ichigo_neixu",actorSymbol:729,slot:"p2",alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,x:500,y:570,facing},input={skill:true,down:true};
   for(let f=548;f<=589;f++){
    ctx.clearRect(0,0,800,600);if(!p.draw(ctx,f,400,500,facing)||!p.bodyArea(f,400,500,facing))throw Error("source geometry");let n=0;const pix=ctx.getImageData(0,0,800,600).data;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("empty");draws.push(n);
   }
   let s=J.enterNeixuDownU(p,a,input),hits=[],sounds=[],qi=[],grant=[];if(!s||J.enterNeixuDownU({...p},a,input)||J.enterNeixuDownU(p,{...a,actorSymbol:270},input))throw Error("invalid entry");
   for(let n=0;n<50&&s.pose!=="idle";n++){
    const r=p.attackArea(s.frame,s.x,s.y,facing);if(r){const v=J.sampleNeixuDownU(p,s,s,{x:r.x+1,y:r.y+1,width:2,height:2})?.hitVO;if(!v)throw Error("marker");hits.push([s.frame,v.id,v.power,v.hitType,v.hurtType]);if(J.sampleNeixuDownU(p,s,s,{x:r.x+r.width,y:r.y,width:2,height:2}))throw Error("zero overlap");}
    if(s.cue){const v=p.sound(s.cue);sounds.push([s.cue,v.length,v.sampleRate,v.numberOfChannels]);}if(s.qiDelta)qi.push([s.frame,s.qiDelta]);if(J.hasNeixuDownUGrant(p,s,"招3"))grant.push(s.frame);
    s=J.stepNeixuDownU(p,s,{animation:true,x:s.x});
   }
   if(s.frame!==1)throw Error("native idle");receipts.push({facing,hits,sounds,qi,grant});
  }
  p.dispose();return {draws:draws.length,min:Math.min(...draws),receipts};
 });console.log(JSON.stringify(proof));assert.equal(proof.draws,84);for(const r of proof.receipts){assert.deepEqual(r.hits.map(h=>h[1]),[...Array(18).fill("zh2"),...Array(4).fill("zh21")]);assert.deepEqual(r.sounds,[[557,21785,22050,1],[558,12691,22050,1]]);assert.deepEqual(r.qi,[[549,5]]);assert.deepEqual(r.grant,[579,580,581,582]);}
 for(const part of ["manifest.json","actor.png","sound-429.wav","sound-93.wav"]){const pattern="**/assets/stock-ichigo-neixu-down-u/"+part;await page.route(pattern,r=>r.abort());assert.equal(await page.evaluate(async()=>{const R=await import("./original-stock-ichigo-neixu.mjs");return await R.loadOriginalIchigoNeixuDownU()===null;}),true);await page.unroute(pattern);}
 console.log(JSON.stringify({missing:4}));
}finally{await b.close();}
