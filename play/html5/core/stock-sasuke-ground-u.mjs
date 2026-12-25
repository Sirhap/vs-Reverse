// Original ordinary Sasuke F2/#548 neutral U (招1). The host supplies live
// target and source world physics; this clock owns only timeline commands.
import {isOriginalSasukeGroundU} from "./original-stock-sasuke-ground-u.mjs";
import {hasSasukeJ2GroundUGrant} from "./stock-sasuke-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);};
const rect=([a,d,x,y])=>F({x:(-11+x)/20,y:(-454+65582*y/65536)/20,width:a*1319/65536/20,height:65582*d*810/65536**2/20});
const body=rect([21529,89026,-216,-638]),lowRect=rect([24749,88854,187,-619]),highRect=rect([28666,106227,142,-1160]);
const low=F({id:"zh1",power:40,hitType:2,hitx:3,hity:-3,hurtTime:400,hurtType:0,isBreakDef:false}),
high=F({...low,id:"zh12",power:70,hitType:3,hitx:5,hity:-5,hurtTime:0,hurtType:1});
const cues=F({366:155,372:53,376:50,377:53});
export function enterSasukeGroundU(pack,a,input,{enabled=true,alive,grounded,j2=null}={}){
 if(!isOriginalSasukeGroundU(pack)||!enabled||alive!==true||grounded!==true||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||
    ![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,a.vecY].every(Number.isFinite)||a.vecY!==0||
    input?.skill!==true||input.attack||input.up||input.down||input.jump||input.super||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===8*a.facing||
      hasSasukeJ2GroundUGrant(j2)&&a.frame===j2.frame&&a.actionLabel==="砍2"&&a.facing===j2.facing))return null;
 return own({id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:360,pose:"attack",actionState:11,actionLabel:"招1",
    inAir:false,vecX:0,vecY:0,dampingX:0,dampingY:0,soundId:null,qiDelta:0,teleported:false,motion:null,brake:null});
}
export function stepSasukeGroundU(pack,s,{animation=false,worldRan=true,physical=s,target=null}={}){
 if(!isOriginalSasukeGroundU(pack)||!owned.has(s)||![physical.x,physical.y,physical.vecX,physical.vecY,physical.dampingX,physical.dampingY].every(Number.isFinite))throw TypeError("Expected live signed Sasuke ground U");
 if(!worldRan)return s;
 let {x,y,vecX,vecY,dampingX,dampingY}=physical,facing=s.facing;
 const inAir=physical.inAir===true,frame=s.frame+Number(animation);
 if(frame===389)return F({...s,x,y,frame:inAir?67:1,pose:inAir?"handoff":"idle",actionLabel:inAir?"落":"站立",actionState:0,
   inAir,vecX:inAir?vecX:0,vecY:inAir?vecY:0,dampingX,dampingY,soundId:null,qiDelta:0,teleported:false,motion:null,brake:null});
 let motion=null,brake=null,teleported=false;
 // FighterCtrler.moveToTarget(-30,0,true): no positive offset edge correction.
 if(animation&&frame===366&&target&&[target.x,target.y].every(Number.isFinite)){
  x=target.x-30*facing;y=target.y;facing=x<target.x?1:-1;teleported=true;
 }
 if(animation&&frame===378){vecX=5.6*facing;vecY=-5.6;motion=F({x:vecX,y:vecY});}
 if(animation&&frame===384){dampingX=dampingY=.4;brake=F({x:.4,y:.4});}
 return own({...s,x,y,facing,frame,inAir,vecX,vecY,dampingX,dampingY,teleported,motion,brake,
  soundId:animation?cues[frame]??null:null,qiDelta:animation&&frame===361?5:0});
}
// F384 setZhao3 grants W+U until the F389 idle callback.
export const hasSasukeGroundUUpUGrant=s=>owned.has(s)&&s.frame>=384&&s.frame<389;
export function readSasukeGroundUGeometry(pack,s){
 if(!isOriginalSasukeGroundU(pack)||!owned.has(s))return null;
 const hit=s.frame>=373&&s.frame<=375?lowRect:s.frame>=380&&s.frame<=382?highRect:null;
 return F({body:s.frame<=362||s.frame>=370?stockSecondJWorldRect(body,s):null,attack:hit?stockSecondJWorldRect(hit,s):null,blank:s.frame>=366&&s.frame<=368});
}
export function readSasukeGroundUHit(pack,s,targetBody){
 const r=stockSecondJIntersection(readSasukeGroundUGeometry(pack,s)?.attack,targetBody);
 return r?F({rect:r,hitVO:s.frame>=380?high:low}):null;
}
