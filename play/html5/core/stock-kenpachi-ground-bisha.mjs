// Kenpachi F2/#503. One owner-bound clock for two native ground specials;
// the upper uses moveToTarget(-50,30,false), not a facing reversal.
import {isOriginalKenpachiBisha} from "./original-stock-kenpachi.mjs";
import {hasKenpachiGroundChainGrant} from "./stock-kenpachi-first-j.mjs";
import {hasKenpachiDirectionGrant} from "./stock-kenpachi-ground.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(pack,s)=>(live.set(s,pack),F(s));
const box=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef,isBisha:true});
const hits=F({bs1atm:vo("bs1",100,6,20,0,1000,0),bsatm:vo("bs",100,5,20,0,0,1,true),sbs1atm:vo("sbs1",20,1,1,-1,300,0),sbsatm:vo("sbs",40,5,10,0,0,1)});
export const isKenpachiGroundBishaClock=(p,s)=>!!s&&isOriginalKenpachiBisha(p,s.group)&&live.get(s)===p;
export function enterKenpachiGroundBisha(pack,a,i,{entry,enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!enabled||!i?.super||i.down||a?.id!=="kenpachi"||a.actorSymbol!==503||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<100||a.qi>300||![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite))return null;
 const group=i.up?"upper-bisha":"neutral-bisha";if(!isOriginalKenpachiBisha(pack,group))return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasKenpachiGroundChainGrant(a.candidateJ,group),direction=a.active==="kenpachi-ground"&&a.frame===a.kenpachiGround?.frame&&hasKenpachiDirectionGrant(entry?.kenpachiGround?.[a.kenpachiGround.group],a.kenpachiGround,group);
 if(!ordinary&&!chain&&!direction)return null;
 const frame=i.up?645:584;
 return own(pack,{group,phase:"cast",frame,x:x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,from:direction?a.kenpachiGround.group:chain?a.candidateJ.actionLabel:a.pose,pose:"bisha",actionLabel:i.up?"上必杀":"必杀",actionState:12,qiDelta:-100,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,inAir:false,isFighter:true,isAlive:true,platformContact:a.platformContact??a.move?.jumpState?.platformContact??null,bodyWarm:!!pack.bodyArea(frame,x,a.y,a.facing),casterOnly:false,cutInStart:false,cutInEnd:false,steelBody:false,dust:false,shine:null,cues:F([])});
}
export function stepKenpachiGroundBisha(pack,s,{worldRan=true,animation=false,paused=false,stage,camera,speedPlus=.5,x=s?.x,y=s?.y,vec2X=s?.vec2X,damping2X=s?.damping2X,target}={}){
 if(!isKenpachiGroundBishaClock(pack,s)||s.phase!=="cast")throw TypeError("Expected signed active Kenpachi ground bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...(s.casterOnly?s:stepStockJumpPhysics({...s,x,y,vec2X,damping2X},{stage,camera,speedPlus})),qiDelta:0,cutInStart:false,cutInEnd:false,dust:false,shine:null,cues:F([])};
 if(animation){const f=++n.frame;n.cues=F(pack.soundCues(f));switch(f){
 case 587:case 647:n.casterOnly=n.cutInStart=true;break;
 case 606:case 663:n.casterOnly=false;n.cutInEnd=true;break;
 case 607:n.steelBody=true;break;
 case 610:n.steelBody=false;n.shine=16776960;break;
 case 611:n.vecX=10*n.facing;n.vecY=0;n.dampingX=1;n.dampingY=0;break;
 case 665:n.dust=true;break;
 case 667:if(target&&[target.x,target.y].every(Number.isFinite)){n.x=target.x-50*n.facing;n.y=target.y+30;}break;
 case 668:n.vecX=2*n.facing;n.vecY=-2;break;
 case 720:n.dampingX=n.dampingY=.2;break;
 case 727:n.shine=16776960;break;
 case 622:case 734:n.actionState=40;break;
 case 639:case 752:Object.assign(n,{phase:n.inAir?"fall":"idle",pose:n.inAir?"jump":"idle",frame:n.inAir?58:1,actionLabel:n.inAir?"落":"站立",actionState:0,vecX:0});break;
 }n.bodyWarm=!!pack.bodyArea(n.frame,n.x,n.y,n.facing);}
 return own(pack,n);
}
export function sampleKenpachiGroundBisha(pack,s,a,targetBody){
 if(!isKenpachiGroundBishaClock(pack,s)||s.phase!=="cast"||s.casterOnly||s.frame!==a.frame||!targetBody)return null;
 const hitVO=hits[pack.attackLabel(s.frame)],area=hitVO&&pack.attackArea(s.frame,a.x,a.y,a.facing),rect=area&&stockSecondJIntersection(box(area),box(targetBody));return rect?F({hitVO,rect}):null;
}
