import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),k=await import("./stock-uryuu-first-j.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [j2,j3]=await Promise.all([m.loadOriginalUryuuSecondJ(),m.loadOriginalUryuuThirdJ()]);
  const roof=stage.floors[0],x=roof.xTo-1,seed={id:"uryuu",actorSymbol:387,x,y:roof.y,facing:-1,pose:"idle",frame:1,vecX:0,vecY:0};
  let a=k.enterUryuuFirstJ(seed,{attack:true},{alive:true,grounded:true});while(a.frame<155)a=k.stepUryuuFirstJ(a,{animation:true});
  a=k.stepUryuuFirstJ(a,{chainPack:j2,input:{attack:true}});while(a.frame<185)a=k.stepUryuuFirstJ(a,{animation:true});
  // The native physics host supplies the current body position (including
  // prior body push) separately from the signed old action clock.
  a=k.stepUryuuFirstJ(a,{thirdPack:j3,input:{attack:true},constrainedX:x,actorSnapshot:{x,y:roof.y,platformContact:roof}});
  const rows=[],cv=document.createElement("canvas");cv.width=500;cv.height=300;const ctx=cv.getContext("2d");
  for(let n=0;n<200&&a.pose!=="idle";n++){a=k.stepUryuuFirstJ(a,{animation:n%2===0,stage});rows.push([a.frame,a.x,a.y,a.vecX,a.vecY,a.inAir]);if(a.frame===223&&!j3.draw(ctx,223,250,180,a.facing))throw Error("source held cel");}
  j2.dispose();j3.dispose();return {roof:roof.y,rows};
 });
 const held=proof.rows.filter(r=>r[0]===223),floor=proof.rows.find(r=>r[0]===229);
 console.log(JSON.stringify({held,frames:[...new Set(proof.rows.map(r=>r[0]))],floor,end:proof.rows.at(-1)}));
 assert(held.length>2&&held.every(r=>r[5])&&held.at(-1)[2]>held[0][2]);
 assert(!proof.rows.some(r=>r[0]>=224&&r[0]<=228));
 assert.equal(floor[2],570);assert.equal(proof.rows.at(-1)[0],1);
}finally{await b.close();}
