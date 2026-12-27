// Original Renji #696 招1/招3. Direct source states; 招2 is a
// separate detached attacker and must never be routed to either.
import {isOriginalRenjiGroundU} from "./original-stock-renji.mjs";
import {hasRenjiGroundUGrant} from "./stock-renji-first-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const cases=F({
 neutral:F({label:"招1",entry:294,end:314,idle:317,qi:295,sounds:[297,299],hit:F({id:"zh1",power:80,hitType:6,hitx:2,hity:2,hurtTime:400,hurtType:0,isBreakDef:false})}),
 up:F({label:"招3",entry:380,end:411,idle:419,qi:381,sounds:[381,383,391,397,405],hit:F({id:"zh3",power:20,hitType:1,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false})})
});
function state(a,direction){
 const p=cases[direction];
 return own({id:"renji",actorSymbol:696,x:a.x,y:a.y,facing:a.facing,pose:"attack",direction,actionLabel:p.label,actionState:11,frame:p.entry,
  vecX:0,vecY:0,dampingX:0,steelBody:false,soundFrame:null,qiDelta:0,upFollowGrant:false,bishaGrant:false,dashGrant:false,jumpGrant:false});
}
export function enterRenjiGroundU(pack,a,input,{alive,grounded,enabled=true,chain=null}={}){
 if(!isOriginalRenjiGroundU(pack)||!enabled||alive!==true||grounded!==true||a?.id!=="renji"||a.actorSymbol!=null&&a.actorSymbol!==696||
   ![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y,a.vecX].every(Number.isFinite)||input?.skill!==true||input.super||input.catch)return null;
 const direction=input.up?"up":!input.down&&!input.attack?"neutral":null;
 if(!direction)return null;
 const idle=a.pose==="idle"&&a.frame===1&&a.vecX===0,walk=a.pose==="walk"&&a.frame>=10&&a.frame<27&&a.vecX===a.facing*8;
 const grant=hasRenjiGroundUGrant(chain,direction)&&a.frame===chain.frame&&a.actionLabel===chain.actionLabel&&a.facing===chain.facing;
 return idle||walk||grant?state(a,direction):null;
}
export function stepRenjiGroundU(pack,s,{worldRan=true,animation=false,constrainedX=s.x,input={}}={}){
 if(!isOriginalRenjiGroundU(pack)||!live.has(s)||!Number.isFinite(constrainedX))throw TypeError("Expected live signed Renji ground U");
 if(!worldRan)return s;
 if(s.direction==="neutral"&&s.frame>=309&&s.frame<314&&input.up===true&&input.skill===true&&!input.super){
  const next=state({...s,x:constrainedX},"up");
  return stepRenjiGroundU(pack,next,{animation,constrainedX});
 }
 const p=cases[s.direction],frame=s.frame+Number(animation);
 if(frame===p.idle)return F({...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,soundFrame:null,qiDelta:0,upFollowGrant:false,bishaGrant:false,dashGrant:false,jumpGrant:false});
 return own({...s,x:constrainedX,frame,actionState:frame>=p.end?40:11,soundFrame:animation&&p.sounds.includes(frame)?frame:null,
   qiDelta:animation&&frame===p.qi?5:0,upFollowGrant:frame>=309&&frame<314,bishaGrant:frame>=401&&frame<411,
   dashGrant:frame>=413&&frame<419,jumpGrant:frame>=413&&frame<419});
}
export function readRenjiGroundUHitVO(pack,s){
 return isOriginalRenjiGroundU(pack)&&live.has(s)&&pack.attackArea(s.frame,s.x,s.y,s.facing)?cases[s.direction].hit:null;
}
// F401 grants ordinary I, removed at F411 endAct.
export const hasRenjiGroundUBishaGrant=s=>live.has(s)&&s.direction==="up"&&s.frame>=401&&s.frame<411&&s.bishaGrant===true;

// F413 restores jump and dash after F411 endAct, until F419 idle.
export const hasRenjiGroundUDashGrant=s=>live.has(s)&&s.direction==="up"&&s.frame>=413&&s.frame<419&&s.dashGrant===true;
