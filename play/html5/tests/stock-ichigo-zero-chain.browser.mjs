import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-zero.mjs"),J=await import("./stock-ichigo-zero-first-j.mjs"),pack=await S.loadOriginalIchigoZeroChain();
  if(!S.isOriginalIchigoZeroChain(pack)||S.isOriginalIchigoZeroChain({...pack}))throw Error("chain pin");
  const ctx=new OffscreenCanvas(340,300).getContext("2d"),all=[],apertures=[],clips=[],grants=[];
  for(const facing of [-1,1]){
   let s=J.enterIchigoZeroFirstJ({id:"ichigo_zero",actorSymbol:270,pose:"idle",frame:1,x:170,y:245,facing,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
   const step=(input={})=>s=J.stepIchigoZeroFirstJ(s,{animation:true,constrainedX:170,chainPack:pack,input});
   while(s.frame<105)step();
   step({attack:true});if(s.frame!==106)throw Error("early J1 grant");
   step({attack:true});if(s.actionLabel!=="砍2")throw Error("J2 not granted");
   // Dedicated entry is on its root even when a 60 Hz callback is not an animation.
   for(let f=115;f<=132;f++){ctx.clearRect(0,0,340,300);if(!pack.draw(ctx,f,170,245,facing))throw Error("J2 draw");let ink=0,d=ctx.getImageData(0,0,340,300).data;for(let i=3;i<d.length;i+=4)if(d[i])ink++;if(!ink)throw Error("blank J2");all.push(ink);const h=pack.attackArea(f,170,245,facing);if(h)apertures.push([facing,f,h.width]);}
   while(s.frame<122)step();step({attack:true});if(s.frame!==123)throw Error("early J2 grant");
   if(!J.hasIchigoZeroGroundGrant(s,"砍技1")||!J.hasIchigoZeroGroundGrant(s,"招2"))throw Error("missing exact J2 grants");
   step({attack:true});if(s.actionLabel!=="砍3"||s.vecX!==10.5*facing||s.soundFrame!==136)throw Error("J3 F135 entry script");
   for(let f=135;f<=154;f++){ctx.clearRect(0,0,340,300);if(!pack.draw(ctx,f,170,245,facing))throw Error("J3 draw");let ink=0,d=ctx.getImageData(0,0,340,300).data;for(let i=3;i<d.length;i+=4)if(d[i])ink++;if(!ink)throw Error("blank J3");all.push(ink);const h=pack.attackArea(f,170,245,facing);if(h)apertures.push([facing,f,h.width]);}
   while(s.frame<138)step();if(s.dampingX!==1.05)throw Error("J3 brake");
   while(s.frame<141)step();const vo=J.readIchigoZeroChainHitVO(pack,s);if(vo.id!=="k3"||vo.power!==60||vo.hitType!==6||vo.hurtType!==0)throw Error("wrong third hit");
   while(s.frame<144)step();grants.push(["招1","必杀","瞬步"].every(l=>J.hasIchigoZeroGroundGrant(s,l)));
   while(s.frame<151)step();grants.push(!J.hasIchigoZeroGroundGrant(s,"必杀")&&s.actionState===40);
   while(s.frame!==1)step();if(s.pose!=="idle")throw Error("wrong idle");
  }
  for(const f of [119,136,137]){const a=pack.sound(f),ac=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),s=ac.createBufferSource();s.buffer=a;s.connect(ac.destination);s.start();const out=await ac.startRendering();if(!out.getChannelData(0).some(v=>Math.abs(v)>.005))throw Error("silent");clips.push([f,out.sampleRate,out.numberOfChannels,out.length]);}
  pack.dispose();return {draws:all.length,min:Math.min(...all),apertures,clips,grants};
 });
 assert.equal(result.draws,76);assert.deepEqual(result.apertures.map(x=>x.slice(0,2)),[-1,1].flatMap(d=>[119,120,141,142,143].map(f=>[d,f])));
 assert.deepEqual(result.clips,[[119,44100,1,8064],[136,22050,1,8257],[137,22050,2,8261]]);assert(result.grants.every(Boolean));
 let missing=0;for(const path of ["stock-ichigo-zero-chain/manifest.json","stock-ichigo-zero-chain/actor.png","stock-ichigo-zero-chain/sound-75.wav","stock-ichigo-zero-j1/sound-48.wav","stock-sasuke-third-j/sound-118.wav"]){
  const route="**/assets/"+path;await page.route(route,r=>r.abort());assert(await page.evaluate(async()=>!await(await import("./original-stock-ichigo-zero.mjs")).loadOriginalIchigoZeroChain()));await page.unroute(route);missing++;
 }
 console.log(JSON.stringify({...result,missing}));
}finally{await b.close();}
