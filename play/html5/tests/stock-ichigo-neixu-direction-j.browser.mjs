import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-neixu.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const R=await import("./original-stock-ichigo-neixu.mjs"),J=await import("./stock-ichigo-neixu-direction-j.mjs"),p=await R.loadOriginalIchigoNeixuDirectionJ();if(!R.isOriginalIchigoNeixuDirectionJ(p)||R.isOriginalIchigoNeixuDirectionJ({...p}))throw Error("direction signature");
  const ctx=new OffscreenCanvas(800,600).getContext("2d"),draws=[],receipts=[];
  for(const facing of [-1,1]){
   const a={id:"ichigo_neixu",actorSymbol:729,slot:"p2",alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,x:500,y:570,facing};
   for(const f of [...Array.from({length:30},(_,i)=>250+i),...Array.from({length:29},(_,i)=>341+i),...Array.from({length:35},(_,i)=>374+i)]){
    ctx.clearRect(0,0,800,600);if(!p.draw(ctx,f,400,500,facing)||!p.bodyArea(f,400,500,facing))throw Error("signed geometry");let n=0;const pix=ctx.getImageData(0,0,800,600).data;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("empty");draws.push(n);
   }
   for(const mode of ["down","up","follow"]){
    const input=mode==="down"?{attack:true,down:true}:{attack:true,up:true},t=J.enterNeixuDirection(p,a,input),hits=[],sounds=[],marks=[],frames=[];if(!t||J.enterNeixuDirection({...p},a,input)||J.enterNeixuDirection(p,{...a,actorSymbol:270},input))throw Error("invalid entry");
    let s=t;for(let n=0;n<200&&s.pose!=="idle";n++){
     if(!frames.includes(s.frame)){frames.push(s.frame);const r=p.attackArea(s.frame,s.x,s.y,facing);if(r){const v=J.sampleNeixuDirection(p,s,s,{x:r.x+1,y:r.y+1,width:2,height:2})?.hitVO;if(!v)throw Error("source hit record");hits.push([s.frame,v.id,v.power,v.hitType,v.hurtType]);}
      if(s.cue){const v=p.sound(s.cue);sounds.push([s.cue,v.length,v.sampleRate,v.numberOfChannels]);}
      if([342,347,351,359,374].includes(s.frame))marks.push([s.frame,s.vecX,s.dampingX,s.qiDelta,s.shine]);
     }
     s=J.stepNeixuDirection(p,s,mode==="follow"?input:{},{animation:n%2===1,x:s.x});
    }
    if(s.frame!==1||mode==="follow"&&!frames.includes(374)||mode!=="follow"&&frames.includes(374))throw Error("native follow");
    receipts.push({facing,mode,hits,sounds,marks});
   }
  }
  p.dispose();return {draws:draws.length,min:Math.min(...draws),receipts};
 });console.log(JSON.stringify(proof));assert.equal(proof.draws,188);for(const r of proof.receipts){if(r.mode==="down")assert.deepEqual(r.hits.map(x=>x[1]),["kj1","kj1","kj12","kj12"]);if(r.mode==="up")assert.equal(r.hits.filter(x=>x[1]==="kj2").length,14);if(r.mode==="follow"){assert.equal(r.hits.filter(x=>x[1]==="kj22").length,24);assert.equal(r.hits.filter(x=>x[1]==="kj21").length,4);assert(r.sounds.some(x=>x.join()==="374,15980,11025,1"));}}
 for(const part of ["stock-ichigo-neixu-direction-j/manifest.json","stock-ichigo-neixu-direction-j/actor.png","stock-ichigo-neixu-direction-j/sound-376.wav","stock-ichigo-neixu-direction-j/sound-6.wav","stock-ichigo-neixu-chain/sound-363.wav","stock-sasuke-third-j/sound-118.wav"]){const pattern="**/assets/"+part;await page.route(pattern,r=>r.abort());assert.equal(await page.evaluate(async()=>{const R=await import("./original-stock-ichigo-neixu.mjs");return await R.loadOriginalIchigoNeixuDirectionJ()===null;}),true);await page.unroute(pattern);}
 console.log(JSON.stringify({missing:6}));
}finally{await b.close();}
