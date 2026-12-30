// Original Didala ground teleport is a source movePercent action, not normal dash()/dashStop().
import {hasDidalaGroundChainGrant} from './stock-didala-first-j.mjs';
import {isOriginalArcadeCandidateDash} from './original-arcade-candidate-dash.mjs';
import {STOCK_WALK_SPEED_PLUS} from './stock-walk.mjs';
const owned=new WeakMap();
function seal(s,p){const f=Object.freeze(s);owned.set(f,p);return f;}
export function enterDidalaDash(pack,a,input,{alive,grounded,enabled=true}={}){
 if(!enabled||!isOriginalArcadeCandidateDash(pack,'didala')||pack.sourceMoveOnly!==true||alive!==true||grounded!==true||a?.id!=='didala'||a.actorSymbol!==524||
  !(a.actionState===0&&['idle','walk'].includes(a.pose)||a.active==='candidate-j'&&a.frame===a.candidateJ?.frame&&hasDidalaGroundChainGrant(a.candidateJ,'dash'))||![1,-1].includes(a.facing)||![a.energy,a.x,a.y].every(Number.isFinite)||a.energy<20&&a.energyOverLoad||input?.dash!==true)return null;
 const facing=input.right?1:input.left?-1:a.facing;
 return seal({...a,x:a.x,frame:pack.first,pose:'dash',actionLabel:'瞬步',actionState:15,facing,vecX:0,vecY:0,dampingX:0,isCross:false,isApplyG:false,isAllowBeHit:false,
  energy:Math.max(0,a.energy-20),energyOverLoad:a.energyOverLoad||a.energy<20,energyCooldown:24,soundFrame:null},pack);
}
// Ground and air use the same #524 frame scripts and actor-owned #32 cue.
export function advanceDidalaTeleportFrame(pack,s,animation=false){
 const frame=s.frame+Number(animation);
 const vecX=animation&&frame===pack.launch?pack.rawSpeed*s.facing:animation&&frame===pack.brake?0:s.vecX;
 return {frame,vecX,soundFrame:animation&&frame===pack.cue?frame:null};
}
export function stepDidalaDash(s,{worldRan=true,animation=false,constrainedX=s.x}={}){
 const pack=owned.get(s);
 if(!isOriginalArcadeCandidateDash(pack,'didala'))throw TypeError('Expected original Didala teleport');
 if(!worldRan)return s;
 if(!Number.isFinite(constrainedX))throw TypeError('Expected stage-clamped x');
 const next=advanceDidalaTeleportFrame(pack,s,animation),x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS;
 if(next.frame===pack.idle)return Object.freeze({...s,x,frame:1,pose:'idle',actionLabel:'站立',actionState:0,vecX:0,isCross:false,isApplyG:true,isAllowBeHit:true,soundFrame:null});
 return seal({...s,x,...next},pack);
}
