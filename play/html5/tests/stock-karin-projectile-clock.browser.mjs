// No default scene claim: authentic signed source, detached projectile and physical clock.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-karin.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-karin.mjs"),G=await import("./stock-karin-ground.mjs"),P=await import("./stock-karin-projectiles.mjs"),p=await S.loadOriginalKarinProjectiles();
  if(!S.isOriginalKarinProjectiles(p))throw Error("original #425 projectile data unavailable");
  const stand={id:"karin",actorSymbol:425,slot:"p2",alive:true,grounded:true,inAir:false,x:300,y:570,facing:1,active:"move",pose:"idle",actionState:0,frame:1,vecX:0};
  const stage={left:0,right:1600,bottom:600,playerBottom:570},state=(up=false)=>G.enterKarinGround({projectiles:p},stand,{skill:true,up});
  let s=state(),shots=[];
  while(s.pose==="attack"){s=G.stepKarinGround(p,s,{animation:true});if(s.fire){const a=P.fireKarinProjectile(p,s,{...s,slot:"p2"},s.frame);if(!a)throw Error("original bullet refused");shots.push(a);if(P.fireKarinProjectile(p,s,{...s,slot:"p2"},s.frame))throw Error("duplicate fire");}}
  let u=state(true);while(u.frame<499)u=G.stepKarinGround(p,u,{animation:true});
  const sky=P.fireKarinProjectile(p,u,{...u,slot:"p2"},499),up=P.advanceKarinProjectile(p,sky,{animation:true,stage});
  const first=shots[0],next=P.advanceKarinProjectile(p,first,{animation:true,stage}),bounds=P.readKarinProjectileSpec(p,404).bounds,target={id:"ichigo",slot:"p1",alive:true,frame:1,cachedBodyFrame:1,hitGap:0};
  const area={x:next.x+bounds.x+1,y:next.y+bounds.y+1,width:2,height:2},hit=P.sampleKarinProjectile(p,next,target,area,{animation:true}),spent=P.hitKarinProjectile(p,next,hit);
  if(!spent)throw Error("valid collision did not retire one-hit projectile");
  let end=spent,callbacks=0;while(end&&callbacks++<30)end=P.advanceKarinProjectile(p,end,{animation:true,stage});
  const canvas=document.createElement("canvas");canvas.width=400;canvas.height=400;const ctx=canvas.getContext("2d");
  p.drawShot(ctx,169,1,150,100,1);p.drawShot(ctx,169,6,150,100,-1,3);p.drawShot(ctx,68,1,200,100,1);
  const pixels=ctx.getImageData(0,0,400,400).data,visible=pixels.filter((_,i)=>i%4===3&&pixels[i]>0).length;
  const a=p.sound(16906),audio=new OfflineAudioContext(1,a.length,a.sampleRate),node=audio.createBufferSource();node.buffer=a;node.connect(audio.destination);node.start();const out=await audio.startRendering();
  return {immutable:Object.isFrozen(p.shotSource(169).rows[1][0][1])&&Object.isFrozen(p.shotPlacement(404).zh1atm[1])&&Object.isFrozen(p.shotBounds(150)),shots:shots.map(x=>[x.sourceFrame,x.symbol,x.vx,x.vy,x.ttl,x.hitsLeft]),y:shots.map(x=>x.y),sky:[sky.symbol,sky.vx,sky.vy,sky.ttl,sky.hitsLeft],up:[up.x-sky.x,up.vy],bounds,hit:[hit.hitVO.id,hit.hitVO.power,spent.phase,spent.soundFrame],callbacks,visible,audio:[out.length,out.sampleRate,out.getChannelData(0).some(x=>Math.abs(x)>.005)],paused:P.advanceKarinProjectile(p,next,{worldRan:false,animation:true,stage})===next,forged:P.fireKarinProjectile({},u,{...u,slot:"p2"},499)===null,
  whiff:P.sampleKarinProjectile(p,next,target,{...area,x:next.x+bounds.x+bounds.width+.001},{animation:true})===null};
 });
 assert.deepEqual(r.shots,[[404,169,20,0,120,1],[407,169,20,0,120,1],[410,169,20,0,120,1]]);
 assert(r.y.every((y,i)=>Math.abs(y-[497.75,502.75,492.75][i])<1e-9));assert.deepEqual(r.sky,[68,10,0,120,3]);assert.deepEqual(r.up,[5,-.5]);
 assert(r.bounds.width>40&&r.bounds.height>30&&r.visible>1000);assert.deepEqual(r.hit,["zh1",50,"hit",16906]);assert.equal(r.callbacks,6);
 assert.deepEqual(r.audio,[11520,11025,true]);assert(r.paused&&r.forged&&r.whiff&&r.immutable);
 for(const missing of ["actor.png","sound-168.wav"]){
  const url="**/assets/stock-karin-projectiles/"+missing;await page.route(url,route=>route.abort());
  assert(await page.evaluate(async()=>{const S=await import("./original-stock-karin.mjs");return !await S.loadOriginalKarinProjectiles();}));
  await page.unroute(url);
 }
 console.log(JSON.stringify({...r,missing:[true,true]}));
}finally{await browser.close();}
