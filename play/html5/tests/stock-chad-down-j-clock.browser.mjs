import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-chad-down-j.mjs",url).href);
 const result=await p.evaluate(async()=>{
 const M=await import("./stock-chad-down-j.mjs"),R=await import("./original-stock-chad.mjs"),F=await import("./stock-first-j.mjs"),S=await import("./stock-second-j.mjs"),pack=await R.loadOriginalChadDownJ(),body=F.readStockFirstJFrame("ichigo",1).body;
 if(M.readChadDownJHitVO(undefined,{frame:271}))throw Error("missing pack must fail");
 const scenarios=[];
 for(const dir of [1,-1])for(const gap of [54,128,450]){
  const x0=450,t={x:x0+dir*gap,y:570,facing:-dir},q=S.stockSecondJWorldRect(body,t),targetBody={x:q.left,y:q.top,width:q.right-q.left,height:q.bottom-q.top};
  const a={id:"chad",actorSymbol:541,active:"move",pose:"idle",actionState:0,facing:dir,x:x0,y:570,alive:true,grounded:true,inAir:false};let s=M.enterChadDownJ(pack,a,{attack:true,down:true},{enabled:true});
  if(!s)throw Error("initial");const events=[],hits=[],sounds=[],poses=[],draw=document.createElement("canvas");draw.width=800;draw.height=600;
  for(let i=0;s.pose!=="idle"&&i<180;i++){
   const prior=s;s=M.stepChadDownJ(pack,s,{animation:i%2===1,targetBody});if(s.event)events.push([s.event,s.frame,s.x,s.vecX,s.checking,s.shadow]);if(s.soundFrame)sounds.push(s.soundFrame);if(M.readChadDownJHitVO(pack,s)&&i%2===1)hits.push([s.frame,M.readChadDownJHitVO(pack,s).power]);if(s.frame===246||s.frame===271)poses.push(pack.draw(draw.getContext("2d"),s.frame,s.x,350,dir,0,s.shadow));
   if(M.readChadDownJHitVO(pack,{...s}))throw Error("unsigned hit");
  }
  scenarios.push({dir,gap,events,hits,sounds,final:s.x,poses});
 }
 return scenarios;});
 console.log(JSON.stringify(result));
 assert(result.filter(r=>r.gap===450).every(r=>!r.hits.length&&r.events.some(e=>e[0]==="end"&&e[1]===255)&&!r.sounds.length));
 assert(result.filter(r=>r.gap<450).every(r=>r.events.some(e=>e[0]==="target-branch"&&e[1]===268&&!e[4]&&!e[5])&&r.hits.length===2&&r.sounds.join()==="269,270"));
}finally{await b.close();}
