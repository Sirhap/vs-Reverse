// Original base Sasuke F2/#548 W+U (招3), two physical markers and blue shadow.
// The live host owns gravity, floor, and world constraints.
import {isOriginalSasukeUpU} from "./original-stock-sasuke-up-u.mjs";
import {hasSasukeGroundUUpUGrant} from "./stock-sasuke-ground-u.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);},none=F([]);
const rect=([a,d,x,y])=>F({x:(-11+x)/20,y:(-454+65582*y/65536)/20,width:a*1319/65536/20,height:65582*d*810/65536**2/20});
const body=rect([21529,89026,-216,-638]),first=rect([56521,100314,-361,-697]),last=rect([65182,95026,-275,-845]);
const firstVO=F({id:"zh3",power:50,hitType:3,hitx:7,hity:-7,hurtTime:700,hurtType:0,isBreakDef:false}),
lastVO=F({...firstVO,id:"zh31",power:60,hitx:10,hity:-5,hurtTime:0,hurtType:1});
const cues=F({460:F([155,53]),468:F([62,53])});
export function enterSasukeUpU(pack,a,input,{alive,grounded,enabled=true,groundU=null}={}){
 if(!isOriginalSasukeUpU(pack)||!enabled||alive!==true||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||
    ![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,a.vecY].every(Number.isFinite)||
    input?.skill!==true||input.up!==true||input.down||input.attack||input.jump||input.super)return null;
 const chain=hasSasukeGroundUUpUGrant(groundU)&&a.frame===groundU.frame&&a.actionLabel==="招1"&&a.facing===groundU.facing;
 const stand=grounded===true&&a.vecY===0&&(a.pose==="idle"&&a.frame===1&&a.vecX===0||a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===8*a.facing);
 if(!chain&&!stand)return null;
 // Original doAction clears velocity and old shadow; the authorized aerial
 // grant at U F384 is not the generic airborne W+U action.
 return own({id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:454,pose:"attack",actionState:11,actionLabel:"招3",
  inAir:grounded!==true,vecX:0,vecY:0,dampingX:0,dampingY:0,motion:null,brake:null,shadow:false,soundIds:none,qiDelta:0});
}
export function stepSasukeUpU(pack,s,{animation=false,worldRan=true,physical=s}={}){
 if(!isOriginalSasukeUpU(pack)||!owned.has(s)||![physical.x,physical.y,physical.vecX,physical.vecY,physical.dampingX,physical.dampingY].every(Number.isFinite))throw TypeError("Expected live signed Sasuke W+U");
 if(!worldRan)return s;
 let {x,y,vecX,vecY,dampingX,dampingY}=physical,shadow=s.shadow;
 const inAir=physical.inAir===true,frame=s.frame+Number(animation);
 if(frame===477)return F({...s,x,y,frame:inAir?67:1,pose:inAir?"handoff":"idle",actionLabel:inAir?"落":"站立",actionState:0,inAir,
  vecX:inAir?vecX:0,vecY:inAir?vecY:0,dampingX,dampingY,shadow:false,motion:null,brake:null,soundIds:none,qiDelta:0});
 let motion=null,brake=null;
 if(animation&&frame===456){vecX=13.6*s.facing;vecY=-8;shadow=true;motion=F({x:vecX,y:vecY});}
 if(animation&&frame===465){dampingX=dampingY=.4;brake=F({x:.4,y:.4});}
 if(animation&&frame===473)shadow=false;
 return own({...s,x,y,frame,inAir,vecX,vecY,dampingX,dampingY,shadow,motion,brake,
  soundIds:animation?cues[frame]??none:none,qiDelta:animation&&frame===455?5:0});
}
export function readSasukeUpUGeometry(pack,s){
 if(!isOriginalSasukeUpU(pack)||!owned.has(s))return null;
 const hit=s.frame===460||s.frame===461?first:s.frame===468||s.frame===469?last:null;
 return F({body:stockSecondJWorldRect(body,s),attack:hit?stockSecondJWorldRect(hit,s):null});
}
export function readSasukeUpUHit(pack,s,targetBody){
 const r=stockSecondJIntersection(readSasukeUpUGeometry(pack,s)?.attack,targetBody);
 return r?F({rect:r,hitVO:s.frame<468?firstVO:lastVO}):null;
}
