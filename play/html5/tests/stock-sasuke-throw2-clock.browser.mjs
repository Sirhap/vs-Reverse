import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-sasuke-throws.mjs",root).href);
 const sides=await page.evaluate(async()=>{
  const {enterSasukeThrow2:enter,stepSasukeThrow2:step,sampleSasukeThrow2Hit:hit}=await import(location.href);
  const j=await(await import("./original-stock-sasuke-third-j.mjs")).loadOriginalSasukeThirdJ(),first=await(await import("./original-stock-sasuke-throw1.mjs")).loadOriginalSasukeThrow1(j);
  const down=await(await import("./original-stock-sasuke-down-j.mjs")).loadOriginalSasukeDownJ(),up=await(await import("./original-stock-sasuke-up-j.mjs")).loadOriginalSasukeUpJ();
  const p=await(await import("./original-stock-sasuke-throw2.mjs")).loadOriginalSasukeThrow2(first,down,up);
  const sides=[];
  for(const facing of [-1,1]){
   const a={id:"sasuke",actorSymbol:548,x:400,y:570,qi:facing===1?297:0,active:"move",pose:"idle",actionState:0,grounded:true,inAir:false,facing,alive:true};
   const ab=p.area(507,400,570,facing,"bdmn"),left=facing===1?ab.x+ab.width+1.99:ab.x-21.99,opts={catchBuffered:true,attackerBody:ab,target:{alive:true,y:570,actionState:0},targetBody:{x:left,width:20}};
   const key=facing===1?{right:true}:{left:true},go=(patch={},actor=a)=>enter(p,actor,key,{...opts,...patch});
   if(go({catchBuffered:false})||go({target:{alive:true,y:571,actionState:0}})||go({target:{alive:true,y:570,actionState:21}})||
      go({targetBody:{x:facing===1?ab.x+ab.width+2:ab.x-22,width:20}})||go({}, {...a,facing:-facing})||enter(p,a,{},opts))throw Error("catch admission boundary");
   let s=go(),world=0;const rows=[],markers=[],sounds=[];
   if(!s||hit(p,s,{x:400,y:520,width:20,height:40}))throw Error("cold state");
   while(s.pose==="throw"){
    if(!world||world%2===1){
     rows.push([s.frame,s.x,s.vecX,s.qi,s.shadow===true]);
     if(s.soundId)sounds.push([s.frame,s.soundId,p.soundAt(s.frame).length]);
     for(const name of ["sh2atm","sh22atm"]){
      const r=p.area(s.frame,s.x,s.y,facing,name);if(!r)continue;
      const h=hit(p,s,r);if(!h||hit(p,{...s},r)||hit(p,s,{...r,x:r.x+r.width}))throw Error("strict marker");
      markers.push([s.frame,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.hitVO.hity,h.hitVO.hurtType,h.hitVO.isBreakDef]);
     }
    }
    if(step(p,s,{animation:true,worldRan:false})!==s)throw Error("frozen advance");
    s=step(p,s,{animation:++world%2===1});
   }
   sides.push({facing,rows,sounds,markers,end:[s.frame,s.x,s.qi]});
  }
  p.dispose();first.dispose();down.dispose();up.dispose();j.dispose();return sides;
 });
 for(const s of sides){
  assert.deepEqual(s.rows.map(r=>r[0]),Array.from({length:27},(_,i)=>507+i));
  assert.deepEqual(s.sounds,[[512,115,23040],[514,118,8261]]);
  assert.deepEqual(s.markers,[[508,"sh2",0,11,0,0,true],[509,"sh2",0,11,0,0,true],...[515,516,517].map(f=>[f,"sh22",150,9,-5,1,false])]);
  assert.deepEqual(s.rows.filter(r=>r[4]).map(r=>r[0]),Array.from({length:18},(_,i)=>512+i));
  const at=f=>s.rows[f-507];assert.equal(at(514)[2],25.6*s.facing);assert(Math.abs(at(515)[1]-400-25.2*s.facing)<1e-8);
  assert.equal(s.end[0],1);assert.equal(s.end[2],s.facing===1?300:20);
  assert(Math.abs(s.end[1]-400-211.2*s.facing)<1e-8);

 }
 console.log(JSON.stringify(sides));
}finally{await b.close();}
