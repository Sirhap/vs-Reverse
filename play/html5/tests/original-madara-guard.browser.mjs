import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"}),url=new URL(process.env.BVN_PREVIEW_URL);
 await p.goto(new URL("core/original-stock-madara-guard.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const G=await import("./original-stock-madara-guard.mjs"),R=await import("./original-stock-madara.mjs"),guard=await G.loadOriginalMadaraGuard(),reactions=await R.loadOriginalMadaraReactions();
  if(!G.isOriginalMadaraGuard(guard)||!R.isOriginalMadaraReactions(reactions)||G.isOriginalMadaraGuard({...guard}))throw Error("source role");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=380;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),orig=ctx.drawImage.bind(ctx),calls=[];
  ctx.imageSmoothingEnabled=false;ctx.fillStyle="#353535";ctx.fillRect(0,0,800,190);ctx.fillStyle="#909090";ctx.fillRect(0,190,800,190);
  ctx.drawImage=function(...args){const m=ctx.getTransform();calls.push([ctx.globalCompositeOperation,m.a,m.b,m.c,m.d,args[1],args[2]]);return orig(...args);};
  function pose(x,y,f,t,face,bg){
   ctx.fillStyle=bg;ctx.fillRect(x-105,y-115,210,150);calls.length=0;
   const ok=guard.draw(ctx,f,x,y,face,t),data=ctx.getImageData(x-105,y-115,210,150).data;
   let blue=0,hash=0,dark=0;
   for(let i=0;i<data.length;i+=4){if(data[i+2]>data[i]+40&&data[i+2]>100)blue++;if(data[i+2]<20&&data[i]<20)dark++;hash=(hash*31+data[i]+data[i+1]+data[i+2]+data[i+3])>>>0;}
   const b=guard.bodyArea(f,x,y,face);return {ok,calls:calls.slice(),blue,hash,dark,body:b};
  }
  const rows=[pose(107,135,917,1,1,"#353535"),pose(355,135,919,3,1,"#353535"),pose(605,135,923,7,-1,"#353535"),
   pose(107,320,919,3,1,"#909090"),pose(355,320,919,9,1,"#909090"),pose(605,320,919,7,-1,"#909090")];
  const b1=guard.bodyArea(919,0,0,1),b2=guard.bodyArea(919,0,0,-1);
  const equalBody=JSON.stringify(guard.bodyArea(919,0,0,1))===JSON.stringify(reactions.bodyArea(919,0,0,1));
  const invalid=guard.bodyArea(916,0,0,1)===null&&!guard.draw(ctx,935,0,0,1,0);
  const sourceOps=ctx.globalCompositeOperation;guard.dispose();reactions.dispose();
  return {rows,b1,b2,equalBody,invalid,sourceOps,retired:!G.isOriginalMadaraGuard(guard)&&!guard.draw(ctx,919,0,0,1,0)};
 });
 assert(r.rows.every(a=>a.ok&&a.blue>100&&a.calls.map(x=>x[0]).join()==="source-over,screen,screen"));
 assert(r.rows[0].calls[1][1]!==r.rows[1].calls[1][1]);assert(r.rows[0].calls[1][2]!==0);
 assert(r.rows[3].hash!==r.rows[4].hash);assert(r.rows[4].hash!==r.rows[5].hash);
 assert(Math.abs(r.b1.x+r.b2.x+r.b1.width)<1e-8);assert(r.equalBody&&r.invalid&&r.retired&&r.sourceOps==="source-over");
 if(process.env.BVN_MADARA_GUARD_SHOT)await p.screenshot({path:process.env.BVN_MADARA_GUARD_SHOT});
 for(const file of ["manifest.json","actor.png"]){
  const match="**/assets/stock-madara-guard/"+file;await p.route(match,q=>q.abort());
  assert(await p.evaluate(async()=>!(await (await import("./original-stock-madara-guard.mjs")).loadOriginalMadaraGuard())&&!(await (await import("./original-stock-madara.mjs")).loadOriginalMadaraReactions())));
  await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await browser.close();}
