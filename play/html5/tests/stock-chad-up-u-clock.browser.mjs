import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-chad-up-j.mjs",url).href);
 const results=await p.evaluate(async()=>{
 const M=await import("./stock-chad-up-j.mjs"),R=await import("./original-stock-chad.mjs"),S=await import("./xianshi-stage.mjs"),pack=await R.loadOriginalChadUpU(),motion=await R.loadOriginalChadMotion(),stage=S.XIANSHI_STAGE,out=[];
 for(const dir of [1,-1]){
  const a={id:"chad",actorSymbol:541,active:"move",pose:"idle",actionState:0,facing:dir,x:450,y:570,alive:true,grounded:true,inAir:false};
  let s=M.enterChadUpU(pack,a,{skill:true,up:true},{enabled:true}),rows=[],sounds=[],qi=0,hits=[],frames=[];const c=document.createElement("canvas");c.width=800;c.height=600;const ctx=c.getContext("2d");
  for(let i=0;s.pose!=="idle"&&i<240;i++){
   s=M.stepChadUpU(pack,s,{animation:i%2===1,stage});if(s.event||s.qiDelta||s.soundFrame)rows.push([s.frame,s.x,s.y,s.vecX,s.vecY,s.event,s.phase]);
   qi+=s.qiDelta;if(s.soundFrame)sounds.push([s.soundFrame,pack.sound(s.soundFrame).length]);if(i%2&&M.readChadUpUHitVO(pack,s))hits.push([s.frame,M.readChadUpUHitVO(pack,s).power]);
   frames.push(s.frame);if(s.phase==="attack")pack.draw(ctx,s.frame,s.x,s.y,dir,s.childFrame??0,s.shadow);else if(s.phase!=="idle")motion.draw(ctx,s.frame,s.x,s.y,dir,s.childFrame??0);
  }
  out.push({dir,rows,sounds,qi,hits,frames:[...new Set(frames)],end:[s.frame,s.phase,s.y,s.x]});
 }
 return out;});
 console.log(JSON.stringify(results));for(const r of results){assert.deepEqual(r.hits,Array.from({length:7},(_,i)=>[434+i,150]));assert.equal(r.qi,10);assert(r.rows.some(x=>x[0]===434&&x[3]===20*r.dir&&x[4]===-15));assert(r.frames.includes(67)&&r.frames.includes(72));assert.deepEqual(r.end.slice(0,2),[1,"idle"]);assert.equal(r.end[3],450+162.75*r.dir);assert(Math.abs(r.end[2]-(r.dir===1?570:493.2))<1e-9);assert.deepEqual(r.sounds,[[433,16128],[434,22932]]);}
}finally{await b.close();}
