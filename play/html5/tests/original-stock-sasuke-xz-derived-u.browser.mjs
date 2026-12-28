import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),J=await import("./stock-sasuke-xz-first-j.mjs"),D=await import("./stock-sasuke-xz-down-j-start.mjs"),U=await import("./stock-sasuke-xz-up-u.mjs"),N=await import("./stock-sasuke-xz-ground-u.mjs");
  const [chain,j4,down,up,neutral]=await Promise.all([S.loadOriginalSasukeXzChain(),S.loadOriginalSasukeXzJ4(),S.loadOriginalSasukeXzDownJStart(),S.loadOriginalSasukeXzUpU(),S.loadOriginalSasukeXzGroundU()]);
  if(!S.isOriginalSasukeXzChain(chain)||!S.isOriginalSasukeXzJ4(j4)||!S.isOriginalSasukeXzDownJStart(down)||!S.isOriginalSasukeXzUpU(up)||!S.isOriginalSasukeXzGroundU(neutral))throw Error("unsigned #602");
  const a={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,facing:1,vecX:0,vecY:0},b={id:"ichigo",alive:true,x:300,y:570};
  let j=J.enterSasukeXzFirstJ({...a,frame:1},{attack:true},{alive:true,grounded:true});while(j.frame!==283)j=J.stepSasukeXzFirstJ(j,{animation:true,input:{attack:true},chainPack:chain,j4Pack:j4});
  const cast={...a,...j,active:"candidate-j",candidateJ:j},jU=U.enterSasukeXzUpU(up,cast,{up:true,skill:true},{j4Pack:j4,target:b});
  let jLate=j;while(jLate.frame!==293)jLate=J.stepSasukeXzFirstJ(jLate,{animation:true,chainPack:chain,j4Pack:j4});
  const jReject=U.enterSasukeXzUpU(up,{...cast,...jLate,candidateJ:jLate},{up:true,skill:true},{j4Pack:j4,target:b});
  let d=D.enterSasukeXzDownJStart(down,a,{attack:true,down:true});while(d.frame!==394){let body=null,r=down.checkerArea(d.frame,d.x+d.vecX*.5,d.y,d.facing);if(r)body={x:r.x+r.width-.125,y:r.y+r.height-.125,width:1,height:1};d=D.stepSasukeXzDownJStart(down,d,{animation:true,targetBody:body});}
  const actor={...a,...d,active:"xz-down-j-start",xzDownJStart:d};
  const w=U.enterSasukeXzUpU(up,actor,{up:true,skill:true},{downJPack:down,target:b}),n=N.enterSasukeXzGroundU(neutral,actor,b,{skill:true},{downJPack:down});
  const w2=U.stepSasukeXzUpU(up,w,{animation:true}),n2=N.stepSasukeXzGroundU(neutral,n,{animation:true});
  let dLate=d;while(dLate.frame!==402)dLate=D.stepSasukeXzDownJStart(down,dLate,{animation:true});
  const actorLate={...actor,...dLate,xzDownJStart:dLate},copy={...actor,xzDownJStart:{...d}};
  return {jU,jReject,w,n,w2,n2,lateW:U.enterSasukeXzUpU(up,actorLate,{up:true,skill:true},{downJPack:down,target:b}),lateN:N.enterSasukeXzGroundU(neutral,actorLate,b,{skill:true},{downJPack:down}),fakeW:U.enterSasukeXzUpU(up,copy,{up:true,skill:true},{downJPack:down,target:b}),fakeN:N.enterSasukeXzGroundU(neutral,copy,b,{skill:true},{downJPack:down})};
 });
 assert.equal(result.jU.frame,701);assert.equal(result.jU.facing,1);assert.equal(result.jU.qiDelta,5);assert.equal(result.jReject,null);
 assert.equal(result.w.frame,700);assert.equal(result.w.actionLabel,"招30");assert.equal(result.w.facing,-1);assert.equal(result.w.qiDelta,0);assert.equal(result.w2.frame,701);assert.equal(result.w2.qiDelta,5);
 assert.equal(result.n.frame,539);assert.equal(result.n.facing,-1);assert.equal(result.n.qiDelta,0);assert.equal(result.n2.frame,540);assert.equal(result.n2.qiDelta,5);
 for(const k of ["lateW","lateN","fakeW","fakeN"])assert.equal(result[k],null);
 console.log(JSON.stringify({J4:result.jU,downW:result.w,downWAdd:result.w2.qiDelta,downN:result.n,downNAdd:result.n2.qiDelta}));
}finally{await b.close();}
