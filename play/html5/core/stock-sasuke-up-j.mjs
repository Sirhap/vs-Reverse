// Original ordinary Sasuke #548 砍技2 (W+J), with signed standing/walk and J2 grants.
import {isOriginalSasukeUpJ} from "./original-stock-sasuke-up-j.mjs";
import {hasSasukeJ2UpJGrant} from "./stock-sasuke-first-j.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);},none=F([]);
const rect=([a,d,x,y])=>F({x:(-11+x)/20,y:(-454+65582*y/65536)/20,width:a*1319/65536/20,height:65582*d*810/65536**2/20});
const body=rect([21529,89026,-216,-638]),m1=rect([60166,114420,-383,-932]),m2=rect([78116,109592,-419,-877]),m3=rect([79988,68316,-478,-687]),m4=rect([51923,67499,-867,-618]),m5=rect([62577,51851,-141,-638]);
const low=F({id:"kj21",power:30,hitType:1,hitx:1,hity:0,hurtTime:400,hurtType:0,isBreakDef:false}),
 high=F({...low,id:"kj2",power:80,hitType:9,hitx:10,hurtTime:0,hurtType:1});
const motion=F({309:[13.6,2.4],319:[13.6,2.4],327:[-13.6,4],340:[13.6,1.6]});
const cues=F({312:F([155,53]),320:F([50,53]),329:F([155,53]),339:F([115]),340:F([118])});
export function enterSasukeUpJ(pack,a,input,{enabled=true,alive,grounded,j2=null}={}){
 if(!isOriginalSasukeUpJ(pack)||!enabled||alive!==true||grounded!==true||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||
    ![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,a.vecY].every(Number.isFinite)||a.vecY!==0||
    input?.attack!==true||input.up!==true||input.down||input.jump||input.super||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===8*a.facing||
      hasSasukeJ2UpJGrant(j2)&&a.frame===j2.frame&&a.actionLabel==="砍2"&&a.facing===j2.facing))return null;
 return own({id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:306,pose:"attack",actionState:11,actionLabel:"砍技2",
    vecX:0,vecY:0,dampingX:0,soundIds:none,qiDelta:0,shine:null});
}
export function stepSasukeUpJ(pack,s,{animation=false,worldRan=true,constrainedX=s.x}={}){
 if(!isOriginalSasukeUpJ(pack)||!owned.has(s)||!Number.isFinite(constrainedX))throw TypeError("Expected live signed Sasuke W+J");
 if(!worldRan)return s;
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,frame=s.frame+Number(animation);
 if(frame===356)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,soundIds:none,qiDelta:0,shine:null});
 const move=animation?motion[frame]:null;
 return own({...s,x,frame,vecX:move?move[0]*s.facing:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX),dampingX:move?move[1]:s.dampingX,
  soundIds:animation?cues[frame]??none:none,qiDelta:animation&&frame===307?10:0,shine:animation&&frame===340?648163:null});
}
export function readSasukeUpJGeometry(pack,s){
 if(!isOriginalSasukeUpJ(pack)||!owned.has(s))return null;
 const f=s.frame,window=f===312||f===313?312:f===320||f===321?320:f===329||f===330?329:f===331||f===332?331:f>=341&&f<=343?341:null;
 const attack=({312:m1,320:m2,329:m3,331:m4,341:m5})[window];
 return F({body:stockSecondJWorldRect(body,s),attack:attack?stockSecondJWorldRect(attack,s):null,window});
}
export function readSasukeUpJHit(pack,s,targetBody){
 const geometry=readSasukeUpJGeometry(pack,s),hit=stockSecondJIntersection(geometry?.attack,targetBody);
 return hit?F({rect:hit,hitVO:geometry.window===341?high:low,window:geometry.window}):null;
}
