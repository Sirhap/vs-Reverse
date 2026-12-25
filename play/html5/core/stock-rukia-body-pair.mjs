import {readStockRukiaShikaiThrowBody} from "./stock-rukia-throws.mjs";
import {readStockRukiaShikaiGuardBody} from "./stock-rukia-shikai-guard.mjs";
import {readStockRukiaShikaiDashBody} from "./stock-rukia-dash.mjs";
import {readStockRukiaShikaiSuperBishaBody} from "./stock-rukia-shikai-super-bisha.mjs";
import {readStockRukiaShikaiUpperBishaBody} from "./stock-rukia-shikai-upper-bisha.mjs";
import {readStockRukiaShikaiGroundBishaBody} from "./stock-rukia-shikai-ground-bisha.mjs";
import {readStockRukiaShikaiUpJBody} from "./stock-rukia-shikai-up-j.mjs";
import {readStockRukiaShikaiDownJBody} from "./stock-rukia-shikai-down-j.mjs";
import {readStockRukiaShikaiUpUBody} from "./stock-rukia-shikai-up-u.mjs";
import {readStockRukiaShikaiDownUBody} from "./stock-rukia-shikai-down-u.mjs";
import {readStockRukiaShikaiGroundUBody} from "./stock-rukia-shikai-ground-u.mjs";
import {isStockRukiaShikaiAirAttack,readStockRukiaShikaiJumpBody} from "./stock-rukia-shikai-jump.mjs";
import {readStockRukiaShikaiJ1Body} from "./stock-rukia-shikai-j1.mjs";
import {readStockRukiaShikaiBody} from "./stock-rukia-shikai-host.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
// Source checkBodyHit after the two fighters render, before hit geometry.
import {NARUTO_STOPPED_HURT_BODY,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {STOCK_RUKIA_WALK as W,readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {resolveStockBodyPush} from "./stock-body-push.mjs";
const freeze=Object.freeze,targetOf=new WeakMap(),ownerOf=new WeakMap();
export const isStockRukiaPushForTarget=(push,b)=>targetOf.has(push)&&targetOf.get(push)===b;
export const isStockRukiaPushForOwner=(push,a)=>ownerOf.has(push)&&ownerOf.get(push)===a;
export function readStockRukiaPush(a,b,{p2Mode,p2Warm,walkWarm=false,p1Wall,p2Wall,speedPlus=.5}={}){
  const newBody=a?.actorSymbol===952?(readStockRukiaShikaiBody(a)??readStockRukiaShikaiJ1Body(a)??readStockRukiaShikaiGroundUBody(a)??readStockRukiaShikaiDownUBody(a)??readStockRukiaShikaiUpUBody(a)??readStockRukiaShikaiDownJBody(a)??readStockRukiaShikaiUpJBody(a)??readStockRukiaShikaiGroundBishaBody(a)??readStockRukiaShikaiUpperBishaBody(a)??readStockRukiaShikaiSuperBishaBody(a)??readStockRukiaShikaiDashBody(a)??readStockRukiaShikaiGuardBody(a)??readStockRukiaShikaiThrowBody(a)??(isStockRukiaShikaiAirAttack(a)?readStockRukiaShikaiJumpBody(a):null)):null;
  if(a?.actorSymbol===952){if(!newBody)return null;}
  else if(walkWarm){try{readStockRukiaWalkBody(a);}catch{return null;}}
  else if(a?.fighterId!=="rukia"||a.actorSymbol!==499||!a.bodyWarm)return null;
  const shift=a.phase==="ground-bisha"&&a.frame>=592&&a.frame<613;
  const ownBody={x:W.bounds.x+(shift?-5:a.phase==="super-bisha"&&a.frame>=768?7.5:0),y:W.bounds.y+(shift?3.25:a.phase==="air-bisha"||a.phase==="super-bisha"&&a.frame<728?-5:0),width:W.bounds.w,height:W.bounds.h};
  let local=null;
  if(p2Mode==="idle"&&p2Warm&&b.frame===1)local=readNarutoSecondJTargetBody(1);
  else if((a.phase==="dash"||newBody)&&p2Mode==="j1"&&b.frame>128)local=readStockFirstJFrame("naruto",b.frame)?.body;
  else if(p2Mode==="guard"&&b.cachedBodyFrame===b.frame)local=readStockGuardBody(b.frame);
  else if((p2Mode==="throw-held"||p2Mode==="down-u-hurt")&&b.frame===1033&&b.cachedBodyFrame===1033)local=NARUTO_STOPPED_HURT_BODY;
  else if(p2Mode==="hurt"&&b.hurtAge>0)local=readNarutoSecondJTargetBody(b.frame);
  else if((p2Mode==="shikai-super-bisha-hurt"||p2Mode==="shikai-up-j-hurt"||p2Mode==="shikai-down-j-hurt"||p2Mode==="shikai-up-u-hurt"||p2Mode==="shikai-chain-hurt"||p2Mode==="throw-mid-hurt"||p2Mode==="throw-j-hurt"||p2Mode==="up-j-hurt"||p2Mode==="down-j-hurt"||p2Mode==="air-j-hurt")&&b.cachedBodyFrame===b.frame){
    local=b.phase==="hurt"?readNarutoSecondJTargetBody(b.frame):
      b.frame===69||b.frame>=74&&b.frame<=78?readNarutoSecondJTargetBody(1):null;
  }
  // #737 F1033 cache may warm on the first fly callback, but there is
  // no body at all on frames 1046–1085. Do not push a knocked-down drawing.
  else if((p2Mode==="shikai-super-bisha-fly"||p2Mode==="shikai-upper-bisha-fly"||p2Mode==="shikai-bisha-fly"||p2Mode==="shikai-up-u-fly"||p2Mode==="throw-u-fly"||p2Mode==="shikai-u-fly"||p2Mode==="up-u-fly"||p2Mode==="ground-bisha-fly"||p2Mode==="air-bisha-heavy"||p2Mode==="air-u-heavy"||p2Mode==="super-bisha-fly")&&b.frame===1033&&b.cachedBodyFrame===1033)local=readNarutoSecondJTargetBody(1034);
  if(!local)return null;
  const actor=(p,ls,id,symbol,heavy,isTouchSide)=>({fighterId:id,actorSymbol:symbol,destroyed:false,isCross:false,
    x:p.x,vecX:p.vecX,isTouchSide,heavy,speedPlus,body:{...ls,x:p.x+ls.x*p.facing-(p.facing<0?ls.width:0),y:p.y+ls.y}});
  const source=newBody?{...actor(a,ownBody,"rukia",952,2,p1Wall),body:newBody}:actor(a,ownBody,"rukia",499,1,p1Wall);
  const push=resolveStockBodyPush(source,actor(b,local,"naruto",737,3,p2Wall),
    {renderHit:true,gameSpeedPlus:speedPlus});
  if(push){targetOf.set(push,b);ownerOf.set(push,a);}return push;
}
