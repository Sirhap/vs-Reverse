import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),G=await import("./stock-sasuke-xz-guard.mjs"),Q=await import("./stock-guard.mjs"),W=await import("./stock-walk.mjs"),J=await import("./stock-first-j.mjs"),R=await import("./stock-second-j.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const p=await S.loadOriginalSasukeXzEncounter(),e=Object.freeze({reactions:p});if(!G.isSasukeXzGuardEntry(e)||G.isSasukeXzGuardEntry({reactions:{...p}}))throw Error("unsigned guard");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0;ctx.drawImage=(...a)=>{count++;return draw(...a);};
  const source=[];for(const f of [1294,1295,1296,1297,1300]){count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,570,1,f-1294))throw Error("guard draw");const b=p.bodyArea(f,0,0,1),q=Q.readStockGuardBody(f,Q.SASUKE_XZ_GUARD_PROFILE);if(!b||Object.keys(b).some(k=>Math.abs(b[k]-q[k])>1e-8))throw Error("guard BDMN mismatch");source.push([f,count,b]);}
  const a={...W.createStockWalk("sasuke_xz",{x:430,y:570,facing:-1}),id:"sasuke_xz",slot:"p2",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:430,y:570,facing:-1,qi:0,hp:1000,energy:100,energyMax:100,energyCooldown:0,justDefenseFrames:0,move:{}};
  const c={mode:40,stage,camera:{zoom:1,targetRect:{left:0,right:1000,top:0,bottom:600}},animation:true,actionEnabled:true},input={down:true};
  let s=a,rows=[];for(let i=0;i<5;i++){s=G.stepSasukeXzGuard(e,s,input,c);rows.push(s);}
  const DJ=await import("./stock-sasuke-xz-down-j-start.mjs"),DU=await import("./stock-sasuke-xz-down-u.mjs"),dj=await S.loadOriginalSasukeXzDownJStart(),du=await S.loadOriginalSasukeXzDownU();
  const guardOpts={guardEntry:e,animation:false,constrainedX:s.x},j=DJ.enterSasukeXzDownJStart(dj,s,{down:true,attack:true},guardOpts),u=DU.enterSasukeXzDownU(du,s,{down:true,skill:true},guardOpts),copy={...s,xzGuardGrant:{...s.xzGuardGrant}};
  if(!j||j.frame!==359||!u||u.frame!==596||DJ.enterSasukeXzDownJStart(dj,copy,{down:true,attack:true},guardOpts)||DU.enterSasukeXzDownU(du,copy,{down:true,skill:true},guardOpts))throw Error("source defense grants");
  const B=await import("./stock-sasuke-xz-super-bisha.mjs"),sp=await S.loadOriginalSasukeXzSuperBisha(),keys={super:true,down:true},opts={entry:e};
  const superMove=B.enterSasukeXzSuperBisha(sp,{...s,qi:300},keys,opts);
  if(superMove?.frame!==1155||superMove.qi!==0||B.enterSasukeXzSuperBisha(sp,{...s,qi:299.99},keys,opts)||B.enterSasukeXzSuperBisha(sp,{...copy,qi:300},keys,opts))throw Error("unsigned or underfunded guard super");
  const owner={id:"ichigo",slot:"p1",actorSymbol:642,alive:true,active:"attack",actionLabel:"砍1",actionState:10,frame:131,cachedBodyFrame:131,x:400,y:570,facing:1};
  const rect=v=>{const m=J.readStockFirstJFrame("ichigo",131).attack,t=p.bodyArea(v.frame,v.x,v.y,v.facing);return R.stockSecondJIntersection(R.stockSecondJWorldRect(m,owner),{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});};
  const h={hitVO:J.readStockFirstJHitVO("ichigo"),rect:rect(s)},hit=G.resolveSasukeXzGuard(e,h,owner,s),broken=G.resolveSasukeXzGuard(e,h,owner,{...s,energy:7.999}),fake=G.resolveSasukeXzGuard(e,h,owner,{...s,xzGuardGrant:{...s.xzGuardGrant}});
  const rear={...s,facing:1},rearHit=G.resolveSasukeXzGuard(e,{...h,rect:rect(rear)},owner,rear);
  let release=s,recovery=[];for(let i=0;i<10;i++){release=G.stepSasukeXzGuard(e,release,{},c);recovery.push(release?.frame);if(release?.pose==="idle")break;}
  return {source,grants:[j.frame,u.frame,superMove.frame],rows:rows.map(r=>[r.frame,r.defenseActive]),hit,broken,fake,rearHit,recovery};
 });
 assert.deepEqual(result.grants,[359,596,1155]);assert.deepEqual(result.source.map(r=>r[0]),[1294,1295,1296,1297,1300]);assert(result.source.every(r=>r[1]>0));assert.deepEqual(result.rows.map(r=>r[0]),[1295,1296,1297,1297,1297]);assert.equal(result.rows.at(-1)[1],true);assert.equal(result.hit.contact.kind,"block");assert.deepEqual([result.hit.contact.hpAfter,result.hit.contact.energyAfter],[998,92]);assert.equal(result.broken.contact.kind,"break");assert.deepEqual([result.broken.contact.hpAfter,result.broken.contact.energyAfter],[994,0]);assert.equal(result.fake,null);assert.equal(result.rearHit,null);assert(result.recovery.includes(1300)&&result.recovery.at(-1)===1);
 console.log(JSON.stringify({source:result.source,rows:result.rows,grants:result.grants,block:result.hit.contact,break:result.broken.contact,recovery:result.recovery,refused:2}));
}finally{await b.close();}
