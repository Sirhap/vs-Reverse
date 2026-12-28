import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-neixu.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const R=await import("./original-stock-ichigo-neixu.mjs"),J=await import("./stock-ichigo-neixu-first-j.mjs"),p=await R.loadOriginalIchigoNeixuChain();if(!R.isOriginalIchigoNeixuChain(p)||R.isOriginalIchigoNeixuChain({...p}))throw Error("chain signature");
  const ctx=new OffscreenCanvas(800,600).getContext("2d"),receipts=[],draws=[];
  for(const facing of [-1,1]){
   for(const f of [...Array.from({length:17},(_,i)=>199+i),...Array.from({length:26},(_,i)=>220+i)]){
    ctx.clearRect(0,0,800,600);if(!p.draw(ctx,f,400,500,facing)||!p.bodyArea(f,400,500,facing))throw Error("signed body draw");let n=0;const pix=ctx.getImageData(0,0,800,600).data;for(let i=3;i<pix.length;i+=4)if(pix[i])n++;if(!n)throw Error("empty");draws.push(n);
    const area=p.attackArea(f,400,500,facing);if(!!area!==[203,204,224,225,226].includes(f))throw Error("source contact area");
   }
   const a={id:"ichigo_neixu",actorSymbol:729,alive:true,grounded:true,x:500,y:570,facing,frame:1,pose:"idle",vecX:0,vecY:0};
   let s=J.enterIchigoNeixuFirstJ(a,{attack:true},{alive:true,grounded:true}),frames=[],hits=[],sounds=[],marks=[];
   for(let n=0;n<120&&s.pose!=="idle";n++){
    if(!frames.includes(s.frame))frames.push(s.frame);const v=J.readIchigoNeixuChainHitVO(p,s);if(v&&p.attackArea(s.frame,s.x,s.y,facing)&&!hits.some(x=>x[0]===s.frame))hits.push([s.frame,v.id,v.power,v.hity,v.hurtType]);
    if(s.soundFrame&&s.frame>=199&&!sounds.some(x=>x[0]===s.soundFrame)){const a=p.sound(s.soundFrame);sounds.push([s.soundFrame,a?.length,a?.sampleRate,a?.numberOfChannels]);}
    if([202,220,223,229,239].includes(s.frame)&&!marks.some(x=>x[0]===s.frame))marks.push([s.frame,s.vecX,s.dampingX,s.actionState]);
    s=J.stepIchigoNeixuFirstJ(s,{animation:n%2===1,input:{attack:true},chainPack:p});
   }
   if(s.frame!==1||!frames.includes(199)||!frames.includes(220)||!frames.includes(239))throw Error("native chain timeline "+JSON.stringify(frames));
   receipts.push({facing,hits,sounds,marks});
  }
  p.dispose();return {receipts,draws:draws.length,min:Math.min(...draws)};
 });console.log(JSON.stringify(proof));assert.equal(proof.draws,86);for(const r of proof.receipts){assert.deepEqual(r.hits,[[203,"k2",40,0,0],[204,"k2",40,0,0],[224,"k3",80,-7,0],[225,"k3",80,-7,0],[226,"k3",80,-7,0]]);assert.deepEqual(r.sounds,[[203,8064,44100,1],[221,9792,11025,1],[222,8261,22050,2]]);}
 for(const part of ["stock-ichigo-neixu-chain/manifest.json","stock-ichigo-neixu-chain/actor.png","stock-ichigo-neixu-chain/sound-363.wav","stock-ichigo-neixu-j1/sound-48.wav","stock-sasuke-third-j/sound-118.wav"]){const pattern="**/assets/"+part;await page.route(pattern,r=>r.abort());assert.equal(await page.evaluate(async()=>{const R=await import("./original-stock-ichigo-neixu.mjs");return await R.loadOriginalIchigoNeixuChain()===null;}),true);await page.unroute(pattern);}
 console.log(JSON.stringify({missing:5}));
}finally{await b.close();}
