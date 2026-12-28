import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(base.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-zy.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const M=await import("./original-stock-sasuke-zy.mjs"),J=await import("./stock-sasuke-zy-ground-u.mjs"),K=await import("./stock-sasuke-zy-first-j.mjs"),pack=await M.loadOriginalSasukeZyGroundU(),chain=await M.loadOriginalSasukeZyChain();
  if(!M.isOriginalSasukeZyGroundU(pack)||!chain)throw Error("signed #966 neutral U source");
  const c=new OffscreenCanvas(600,350),ctx=c.getContext("2d",{willReadFrequently:true}),rows=[],stage={left:-5000,right:5000,bottom:600,playerBottom:570};
  const spec=pack.bullet();if(spec.symbol!==615||Math.abs(spec.x-15.45)>1e-9||Math.abs(spec.outerX+2.3)>1e-9||Math.abs(spec.y+26.75)>1e-9)throw Error("native spawn origin");
  for(const d of [-1,1]){
   const a={id:"sasuke_zy",actorSymbol:966,slot:"p2",active:"move",pose:"idle",frame:1,actionState:0,alive:true,grounded:true,x:300,y:300,vecX:0,vecY:0,facing:d},input={skill:true};
   for(const bad of [{...a,actorSymbol:548},{...a,actorSymbol:602},{...a,active:"guard",actionState:20},{...a,grounded:false}])if(J.enterSasukeZyGroundU(pack,bad,input))throw Error("wrong native state");
   if(J.enterSasukeZyGroundU(chain,a,input)||J.enterSasukeZyGroundU(pack,a,{...input,up:true}))throw Error("wrong pack/input");
   if(!J.enterSasukeZyGroundU(pack,{...a,pose:"walk",frame:10,vecX:10*d},input))throw Error("native walk U");
   let j=K.enterSasukeZyFirstJ(a,{attack:true},{alive:true,grounded:true});
   for(const f of [138,139,143]){while(j.frame!==f)j=K.stepSasukeZyFirstJ(j,{animation:true,chainPack:chain});const src={...a,...j,active:"candidate-j",candidateJ:j};if(Boolean(J.enterSasukeZyGroundU(pack,src,input))!==(f!==138)||J.enterSasukeZyGroundU(pack,{...src,candidateJ:{...j}},input))throw Error("J1 grant");}
   j=K.stepSasukeZyFirstJ(j,{animation:true,input:{attack:true},chainPack:chain});
   for(const f of [159,160,166,167]){while(j.frame!==f)j=K.stepSasukeZyFirstJ(j,{animation:true,chainPack:chain});const src={...a,...j,active:"candidate-j",candidateJ:j};if(Boolean(J.enterSasukeZyGroundU(pack,src,input))!==([160,166].includes(f)))throw Error("J2 grant");}
   let s=J.enterSasukeZyGroundU(pack,a,input),cues=[],grants=[],qi=0,paint=0,shot=null;
   while(s.pose!=="idle"){
    ctx.clearRect(0,0,600,350);if(!pack.draw(ctx,s.frame,300,300,d)||!ctx.getImageData(0,0,600,350).data.some((v,i)=>i%4===3&&v>0)||pack.attackArea(s.frame,300,300,d))throw Error("source root must not attack");
    paint++;if(J.sasukeZyGroundUGrant(pack,s,"bisha"))grants.push(s.frame);
    if(J.stepSasukeZyGroundU(pack,s,{worldRan:false,animation:true})!==s)throw Error("pause advanced");
    s=J.stepSasukeZyGroundU(pack,s,{animation:true});qi+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);
    if(s.fire){shot=J.fireSasukeZyGroundU(pack,s,{...a,...s},44);if(!shot||J.fireSasukeZyGroundU(pack,s,{...a,...s},44)||J.fireSasukeZyGroundU(pack,{...s},{...a,...s},44))throw Error("one native fire");}
   }
   const initial=shot,vis=[],blank=[];for(let f=1;f<=24;f++){ctx.clearRect(0,0,600,350);if(!pack.drawBullet(ctx,f,300,200,d))throw Error("signed bullet frame");(ctx.getImageData(0,0,600,350).data.some((v,i)=>i%4===3&&v>0)?vis:blank).push(f);}
   let q=shot;for(let i=0;i<24;i++)q=J.advanceSasukeZyBullet(pack,q,{animation:i%2===0,stage});if(Math.abs(q.vx)!==8||q.ttl!==156)throw Error("real damping/min/hold");
   const hitRows=[];for(let i=0;i<4;i++){const body={x:q.x-15,y:q.y-15,width:30,height:30},target={id:"ichigo",slot:"p1",alive:true,frame:1,cachedBodyFrame:1,canBeHit:true,hitGap:0,isTouchSide:i===1};
    const h=J.sampleSasukeZyBullet(pack,q,target,body,{animation:true});if(!h||h.hitVO.power!==20||h.ownerQiGain!==2||J.sampleSasukeZyBullet(pack,q,{...target,hitGap:1},body,{animation:true})||J.sampleSasukeZyBullet(pack,{...q},target,body,{animation:true}))throw Error("true native bullet sample");
    const next=J.hitSasukeZyBullet(pack,q,h);if(!next||J.hitSasukeZyBullet(pack,q,h)||J.hitSasukeZyBullet(pack,q,{...h}))throw Error("single bullet contact receipt");
    hitRows.push([next.hitsLeft,Math.abs(next.vx),next.phase]);q=next;
   }
   if(q.frame!==17||q.phase!=="hit")throw Error("fourth real hit terminal");for(let i=0;i<6;i++)q=J.advanceSasukeZyBullet(pack,q,{animation:true,stage});if(q.frame!==23||J.advanceSasukeZyBullet(pack,q,{animation:true,stage})!==null)throw Error("original F24 removal");
   let miss=initial;for(let i=0;i<179;i++)miss=J.advanceSasukeZyBullet(pack,miss,{stage});if(miss.ttl!==1||J.advanceSasukeZyBullet(pack,miss,{stage})!==null)throw Error("180 raw callbacks timeout");
   rows.push({d,paint,qi,cues,grants,vis,blank,hitRows,spawn:[initial.x,initial.y],rect:spec.rect});
  }
  const audio=[];for(const f of [316,317]){const a=pack.sound(f),c=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),n=c.createBufferSource();n.buffer=a;n.connect(c.destination);n.start();const pcm=await c.startRendering();audio.push([f,pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]);}
  pack.dispose();chain.dispose();return {rows,audio};
 });
 assert(out.rows.every(x=>x.paint===29&&x.qi===5&&x.cues.join()==="316,317"&&x.blank.join()==="17,18,21,22"&&x.hitRows.map(r=>r[0]).join()==="3,2,1,0"));
 assert.deepEqual(out.audio,[[316,19584,44100,2,true],[317,12691,22050,1,true]]);
 for(const path of ["**/stock-sasuke-zy-groundu/manifest.json","**/stock-sasuke-zy-groundu/actor.png","**/stock-sasuke-up-j/sound-155.wav","**/stock-sasuke-zy-groundu/sound-288.wav"]){
  await p.route(path,r=>r.abort());assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-zy.mjs")).loadOriginalSasukeZyGroundU())));await p.unroute(path);
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
