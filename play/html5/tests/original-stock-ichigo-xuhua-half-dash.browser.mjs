import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage();await page.goto(new URL("core/original-stock-ichigo-xuhua-half.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const S=await import("./original-stock-ichigo-xuhua-half.mjs"),D=await import("./stock-ichigo-xuhua-half-dash.mjs"),p=await S.loadOriginalIchigoXuhuaHalfDash();
  const actor=(x,facing,energy=100,energyOverLoad=false)=>({id:"ichigo_xuhua_half",actorSymbol:1855,slot:"p2",alive:true,active:"move",pose:"idle",frame:1,x,y:570,facing,vecX:0,vecY:0,actionState:0,grounded:true,inAir:false,isTouchBottom:true,isAllowBeHit:true,canBeHit:true,energy,energyMax:100,energyOverLoad});
  const ctx=new OffscreenCanvas(240,160).getContext("2d",{willReadFrequently:true}),paint=(f,dir,shadow)=>{ctx.clearRect(0,0,240,160);if(!p.draw(ctx,f,120,125,dir,0,shadow))throw Error("original dash draw");return ctx.getImageData(0,0,240,160).data;};
  const rows=[];
  for(const dir of [1,-1]){
   let {actor:s,receipt}=D.enterIchigoXuhuaHalfDash(p,actor(dir===1?360:660,dir),{dash:true},{animation:false});
   const trace=[],events=[];const add=()=>{trace.push([s.frame,s.x,s.vecX,s.dampingX,s.isCross,s.isAllowBeHit,s.energy,s.bishaGranted]);events.push(...receipt.events.map(e=>[e.type,e.frame]));};add();
   for(let i=0;i<40&&s.active==="dash";i++){({actor:s,receipt}=D.stepIchigoXuhuaHalfDash(p,s,{animation:i%2===0}));add();}
   const a=paint(27,dir,false),sh=paint(27,dir,true);let alpha=0,mismatches=0;
   for(let i=0;i<a.length;i+=4)if(a[i+3]===255){alpha++;if(a[i+3]!==sh[i+3]||[0,1,2].some(c=>Math.abs(sh[i+c]-Math.max(0,a[i+c]-200))>2))mismatches++;}
   rows.push({dir,trace,events,alpha,mismatches});
  }
  const over=D.enterIchigoXuhuaHalfDash(p,actor(360,1,10),{dash:true},{animation:false}).actor;
  return {rows,over:[over.energy,over.energyOverLoad],refusal:!D.enterIchigoXuhuaHalfDash(p,actor(360,1,0,true),{dash:true}),fake:!D.enterIchigoXuhuaHalfDash({...p},actor(360,1),{dash:true})};
 });
 for(const {dir,trace,events,alpha,mismatches} of r.rows){
  assert.deepEqual(events,[["dash-enter",26],["dash-launch",27],["dash-stop",34],["dash-idle",37]]);
  const launch=trace.find(x=>x[0]===27),brake=trace.find(x=>x[0]===34),last=trace.at(-1);
  assert.equal(launch[2],30*dir);assert(launch[4]&&!launch[5]&&launch[7]);assert.equal(brake[3],15);assert(!brake[4]&&brake[5]&&!brake[7]);assert.equal(last[0],1);assert.equal(last[2],0);assert.equal(last[6],80);assert(alpha>100&&mismatches<alpha*.25,JSON.stringify({alpha,mismatches}));
 }
 assert.deepEqual(r.over,[0,true]);assert(r.refusal&&r.fake);console.log(JSON.stringify(r));
}finally{await b.close();}
