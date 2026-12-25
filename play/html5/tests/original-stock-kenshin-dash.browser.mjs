import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage();await page.goto(new URL("core/original-stock-kenshin.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-kenshin.mjs"),D=await import("./stock-kenshin-dash.mjs"),p=await S.loadOriginalKenshinDash();
  const actor=(x,facing,energy=100,energyOverLoad=false)=>({id:"kenshin",actorSymbol:618,slot:"p2",alive:true,active:"move",pose:"idle",frame:1,x,y:570,facing,vecX:0,vecY:0,actionState:0,grounded:true,inAir:false,isTouchBottom:true,isAllowBeHit:true,canBeHit:true,energy,energyMax:100,energyOverLoad});
  const ctx=new OffscreenCanvas(240,160).getContext("2d",{willReadFrequently:true}),paint=(f,dir,shadow)=>{ctx.clearRect(0,0,240,160);if(!p.draw(ctx,f,120,125,dir,0,shadow))throw Error("original dash draw");return ctx.getImageData(0,0,240,160).data;};
  const rows=[];
  const {loadOriginalGroundDashClip}=await import("./stock-ground-dash-fx.mjs"),clip=await loadOriginalGroundDashClip();if(!clip)throw Error("original dash dust missing");
  const dust=clip.read(1),cell=dust.cell;ctx.clearRect(0,0,240,160);ctx.drawImage(dust.image,cell.sx,cell.sy,cell.width,cell.height,120+cell.x,125+cell.y,cell.width,cell.height);
  const dustInk=ctx.getImageData(0,0,240,160).data.some((v,i)=>i%4===3&&v>0);
  const pcm=clip.audio[18],off=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),node=off.createBufferSource();node.buffer=pcm;node.connect(off.destination);node.start();const pcmReal=(await off.startRendering()).getChannelData(0).some(x=>x!==0);clip.dispose();
  for(const dir of [1,-1]){
   let {actor:s,receipt}=D.enterKenshinDash(p,actor(dir===1?360:660,dir),{dash:true},{animation:false});
   const trace=[],events=[];const add=()=>{trace.push([s.frame,s.x,s.vecX,s.dampingX,s.isCross,s.isAllowBeHit,s.energy,s.bishaGranted]);events.push(...receipt.events.map(e=>[e.type,e.frame]));};add();
   for(let i=0;i<40&&s.active==="dash";i++){({actor:s,receipt}=D.stepKenshinDash(p,s,{animation:i%2===0}));add();}
   const blank=paint(29,dir,false),visible=paint(34,dir,false);let alpha=0,mismatches=0;
   for(let i=3;i<blank.length;i+=4){mismatches+=blank[i]!==0;alpha+=visible[i]>0;}
   rows.push({dir,trace,events,alpha,mismatches});
  }
  const over=D.enterKenshinDash(p,actor(360,1,10),{dash:true},{animation:false}).actor;
  return {rows,dustInk,pcmReal,pcmLength:pcm.length,over:[over.energy,over.energyOverLoad],refusal:!D.enterKenshinDash(p,actor(360,1,0,true),{dash:true}),fake:!D.enterKenshinDash({...p},actor(360,1),{dash:true})};
 });
 for(const {dir,trace,events,alpha,mismatches} of r.rows){
  assert.deepEqual(events,[["dash-enter",27],["dash-dust",28],["dash-launch",29],["dash-stop",32],["dash-idle",38]]);
  const launch=trace.find(x=>x[0]===29),brake=trace.find(x=>x[0]===32),last=trace.at(-1);
  assert.equal(launch[2],54*dir);assert(launch[4]&&!launch[5]&&launch[7]);assert.equal(brake[3],27);assert(!brake[4]&&brake[5]&&!brake[7]);assert.equal(last[0],1);assert.equal(last[2],0);assert.equal(last[6],80);assert(alpha>100&&mismatches===0,JSON.stringify({alpha,mismatches}));
 }
 assert(r.dustInk&&r.pcmReal&&r.pcmLength===17952);assert.deepEqual(r.over,[0,true]);assert(r.refusal&&r.fake);console.log(JSON.stringify(r));
}finally{await b.close();}
