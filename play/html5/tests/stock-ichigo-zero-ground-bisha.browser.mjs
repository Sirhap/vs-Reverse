import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),J=await import("./stock-ichigo-zero-ground-bisha.mjs"),X=await import("./xianshi-stage.mjs"),pack=await S.loadOriginalIchigoZeroGroundBisha();
  if(!S.isOriginalIchigoZeroGroundBisha(pack)||pack.face("bisha")?.width!==170||pack.face("bisha")?.height!==120)throw Error("original face");
  const ctx=new OffscreenCanvas(800,600).getContext("2d"),draws=[],receipts=[];
  for(const facing of [-1,1]){
   const a={id:"ichigo_zero",slot:"p2",actorSymbol:270,alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,x:500,y:570,facing,qi:200,vecX:0};
   if(J.enterZeroGroundBisha(pack,{...a,qi:99},{super:true})||J.enterZeroGroundBisha({...pack},a,{super:true})||J.enterZeroGroundBisha(pack,{...a,inAir:true},{super:true}))throw Error("false entry");
   for(let f=411;f<485;f++){ctx.clearRect(0,0,800,600);if(!pack.draw(ctx,f,400,450,facing))throw Error("draw");let n=0;const pix=ctx.getImageData(0,0,800,600).data;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("blank");draws.push(n);if(Boolean(pack.bodyArea(f,400,450,facing))!==(f<414||f>=432))throw Error("native body");}
   let stale=null;for(const limit of [1,0,3]){
    let q=J.enterZeroGroundBisha(pack,a,{super:true}),target={id:"ichigo",slot:"p1",actionState:stale?21:0,zeroBishaHurt:stale},hits=[],held=[],cues=[],floor=null,peak=570,steel=[],seen=new Set();
    for(let i=0;i<350&&q.phase==="cast";i++){
     if(q.casterOnly&&!held.includes(q.frame))held.push(q.frame);if(q.steelBody&&!steel.includes(q.frame))steel.push(q.frame);peak=Math.min(peak,q.y);
     if(q.event==="floor-impact")floor={frame:q.frame,y:q.y};for(const id of q.cues)if(!cues.some(c=>c[0]===id))cues.push([id,pack.sound(id)?.length]);
     const m=pack.attackArea(q.frame,q.x,q.y,facing);if(m){const s=J.sampleZeroGroundBisha(pack,q,{...a,frame:q.frame,x:q.x,y:q.y},{x:m.x+1,y:m.y+1,width:2,height:2});
      if(s&&!seen.has(s.hitVO.id)&&hits.length<limit){seen.add(s.hitVO.id);hits.push([q.frame,s.hitVO.id,s.hitVO.power]);
       const contact={kind:"hit",attacker:"p2",target:"p1",hitVO:s.hitVO,sourceFrame:q.frame,id:s.hitVO.id};
       if(J.acceptZeroGroundBishaHit(pack,q,{...s},contact)||J.acceptZeroGroundBishaHit(pack,q,s,{...contact,kind:"block"}))throw Error("forged/guarded source hit receipt");
       target={...target,actionState:21,zeroBishaHurt:J.acceptZeroGroundBishaHit(pack,q,s,contact)};if(limit===1)stale=target.zeroBishaHurt;
      }
     }
     q=J.stepZeroGroundBisha(pack,q,{animation:i%2===1,worldRan:!q.casterOnly,stage:X.XIANSHI_STAGE,target});
    }
    if(q.frame!==1||q.qi!==100||hits.length!==limit||held.join()!==Array.from({length:16},(_,i)=>415+i).join())throw Error("native branch");
    if(limit===0&&cues.length!==2||limit===1&&cues.length!==2||limit===3&&(!floor||peak>=570||cues.length!==4||hits.map(h=>h[2]).join()!=="80,80,100"))throw Error("branch timeline "+JSON.stringify({limit,cues,floor,peak,hits}));
    receipts.push({facing,limit,held,hits,cues,floor,peak,steel});
   }
  }
  pack.dispose();return {draws:draws.length,min:Math.min(...draws),receipts};
 });assert.equal(result.draws,148);console.log(JSON.stringify(result));
 for(const part of ['manifest.json','actor.png','bsface1.png','sound-133.wav','sound-134.wav','sound-167.wav','sound-168.wav']){const pattern='**/assets/stock-ichigo-zero-ground-bisha/'+part;await page.route(pattern,r=>r.abort());assert.equal(await page.evaluate(async()=>{const S=await import('./original-stock-ichigo-zero.mjs');return await S.loadOriginalIchigoZeroGroundBisha()===null;}),true,part);await page.unroute(pattern);}
 console.log(JSON.stringify({missing:7,staleCastRejected:true,guardedReceiptRejected:true}));
}finally{await b.close();}
