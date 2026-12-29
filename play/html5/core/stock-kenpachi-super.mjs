// F819 checks the current target's hurtHit, not a historical contact or a
// defenseHit. All branch samples and clocks retain their native owner identity.
import {isOriginalKenpachiSuper} from "./original-stock-kenpachi.mjs";
import {hasKenpachiGuardGrant} from "./stock-kenpachi-guard.mjs";
import {hasKenpachiGroundChainGrant} from "./stock-kenpachi-first-j.mjs";
import {hasKenpachiDirectionGrant} from "./stock-kenpachi-ground.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),sampleCasts=new WeakMap(),own=(o,s)=>(states.set(s,o),F(s));
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef,isBisha:true});
const hits=F({cbs1atm:vo("cbs1",40,6,6,0,1000,0),cbs2atm:vo("cbs2",20,1,4,0,2000,0),cbs3atm:vo("cbs3",40,6,2,-4,1000,0),cbs4atm:vo("cbs4",10,1,1,-.2,1000,0,true),cbs5atm:vo("cbs5",20,2,3,-3,1000,0),cbsatm:vo("cbs",60,7,15,-15,0,1)});
const source=(o,g)=>g==="super-opening"?o.kenpachiSuperOpen:o.kenpachiSuperHit;
export function isKenpachiSuper(e,s){return !!s&&states.get(s)?.entry===e&&isOriginalKenpachiSuper(source(e,s.group),s.group);}
export function enterKenpachiSuper(e,a,i,{enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!enabled||!i?.super||!i.down||i.up||a?.id!=="kenpachi"||a.actorSymbol!==503||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||a.qi!==300||![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite)||!isOriginalKenpachiSuper(e?.kenpachiSuperOpen,"super-opening")||!isOriginalKenpachiSuper(e?.kenpachiSuperHit,"super-hit"))return null;
 const stand=a.active==="move"&&a.pose==="idle"&&a.actionState===0,j=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasKenpachiGroundChainGrant(a.candidateJ,"super-bisha"),w=a.active==="kenpachi-ground"&&a.frame===a.kenpachiGround?.frame&&hasKenpachiDirectionGrant(e.kenpachiGround?.[a.kenpachiGround.group],a.kenpachiGround,"super-bisha");
 if(!stand&&!j&&!w&&!hasKenpachiGuardGrant(e,a))return null;
 return own({entry:e},{group:"super-opening",phase:"cast",frame:758,x:x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,pose:"bisha",actionLabel:"超必杀",actionState:12,qiDelta:-300,vecX:0,vecY:0,dampingX:0,steelBody:false,isSuperSteelBody:false,casterOnly:false,cutInStart:false,cutInEnd:false,shadow:false,shine:null,cues:F([]),childTick:0,bodyWarm:!!e.kenpachiSuperOpen.bodyArea(758,x,a.y,a.facing)});
}
export function stepKenpachiSuper(e,s,{worldRan=true,animation=false,paused=false,constrainedX=s?.x,speedPlus=.5,currentHurtSample=null}={}){
 if(!isKenpachiSuper(e,s)||s.phase!=="cast")throw TypeError("Signed active Kenpachi super");
 if(paused||!worldRan&&!s.casterOnly)return s;const o=states.get(s),n={...s,x:s.casterOnly?s.x:constrainedX+s.vecX*speedPlus,vecX:s.casterOnly?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5),qiDelta:0,cutInStart:false,cutInEnd:false,shine:null,cues:F([])};
 if(animation){const f=++n.frame;switch(f){
 case 760:n.casterOnly=n.cutInStart=true;break;
 case 804:n.casterOnly=false;n.cutInEnd=true;break;
 case 805:n.steelBody=n.isSuperSteelBody=n.shadow=true;n.vecX=20*s.facing;n.dampingX=1;break;
 case 819:if(sampleCasts.get(currentHurtSample)===o&&currentHurtSample.hitVO===hits.cbs1atm){n.group="super-hit";n.frame=830;n.actionLabel="超必杀1";}break;
 case 831:n.steelBody=n.isSuperSteelBody=false;break;
 case 832:case 837:case 876:case 892:n.vecX=(f===832?5:f===837?3:10)*s.facing;n.dampingX=f>=876?.5:0;break;
 case 870:n.dampingX=.5;break;
 case 913:n.shadow=false;break;
 case 984:n.shine=16776960;break;
 case 999:n.actionState=40;break;
 case 828:case 1018:Object.assign(n,{frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,steelBody:false,isSuperSteelBody:false,shadow:false});break;
 }const p=source(e,n.group);n.cues=F(p.soundCues(n.frame));n.bodyWarm=n.phase==="idle"||!!p.bodyArea(n.frame,n.x,n.y,n.facing);n.childTick=n.frame>=984?n.frame-984:n.frame>=915?n.frame-915:0;}
 return own(o,n);
}
export function sampleKenpachiSuper(e,s,a,b){
 if(!isKenpachiSuper(e,s)||s.phase!=="cast"||s.casterOnly||s.frame!==a.frame||!b)return null;const p=source(e,s.group),hitVO=hits[p.attackLabel(s.frame)],r=hitVO&&p.attackArea(s.frame,a.x,a.y,s.facing),box=v=>({left:v.x,top:v.y,right:v.x+v.width,bottom:v.y+v.height}),rect=r&&stockSecondJIntersection(box(r),box(b));if(!rect)return null;const sample=F({hitVO,rect,sourceFrame:s.frame});sampleCasts.set(sample,states.get(s));return sample;
}
