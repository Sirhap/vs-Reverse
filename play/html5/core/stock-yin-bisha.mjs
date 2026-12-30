import {hasYinGroundDashBishaGrant} from "./stock-ground-dash.mjs";
import {hasYinDefenseGrant} from "./stock-yin-defense.mjs";
// #435 three authored Bisha roots, explicit ordinary/granted source entry.
// FighterMcCtrler: floor SUPER→UP→normal; move grants UP and normal only.
import {isOriginalYinBisha} from "./original-stock-yin.mjs";
import {hasYinChainGrant} from "./stock-yin-first-j.mjs";
import {hasYinGroundGrant} from "./stock-yin-ground.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(p,s)=>(live.set(s,p),F(s));
const specs=F({
 "neutral-bisha":F({start:596,cutIn:600,endCutIn:623,shine:[626],end:634,idle:662,cost:100,label:"必杀",actionState:12}),
 "upper-bisha":F({start:671,cutIn:673,endCutIn:695,shine:[],end:742,idle:763,cost:100,label:"上必杀",actionState:12}),
 "super-bisha":F({start:786,cutIn:789,endCutIn:821,shine:[823,885],end:890,idle:916,cost:300,label:"超必杀",actionState:13})
});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef=false)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef,isBisha:true});
const hits=F({bs:vo("bs",300,5,20,0,0,1),sbs:vo("sbs",30,1,0,-1,500,0),sbs1:vo("sbs1",50,1,8,-8,0,1),cbs1:vo("cbs1",20,4,5,0,500,0),cbs:vo("cbs",300,5,20,0,0,1,true)});
const box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
export const yinBishaPack=(e,group)=>e?.yinBisha?.[group];
export const isYinBisha=(p,s)=>!!s&&Object.hasOwn(specs,s.group)&&isOriginalYinBisha(p,s.group)&&live.get(s)===p;
const damp=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
function grant(e,a,group){
 if(hasYinGroundDashBishaGrant(a))return "dash";
 if(group==="super-bisha"&&hasYinDefenseGrant(a))return a.pose;
 if(a.active==="move"&&a.actionState===0&&(a.pose==="idle"||a.pose==="walk"&&group!=="super-bisha"))return a.pose;
 if(a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasYinChainGrant(a.candidateJ,group))return a.actionLabel;
 if(a.active==="yin-ground"&&a.frame===a.yinGround?.frame&&hasYinGroundGrant(e,a.yinGround,group))return a.actionLabel;
}
export function enterYinBisha(e,a,input,{enabled=true,x=a?.x,speedPlus=.5,group}={}){
 if(!enabled||a?.id!=="yin"||a.actorSymbol!==435||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!input?.super||
   ![x,a.y,a.qi,speedPlus].every(Number.isFinite)||speedPlus<=0||![1,-1].includes(a.facing))return null;
 for(const g of ["super-bisha","upper-bisha","neutral-bisha"]){
  const q=specs[g],p=yinBishaPack(e,g),from=grant(e,a,g),held=g==="super-bisha"?input.down===true:g==="upper-bisha"?input.up===true:!input.up&&!input.down;
  if(group&&g!==group||!held||!from||!isOriginalYinBisha(p,g)||a.qi<q.cost)continue;
  const moved=x+((a.vecX??0)+(a.vec2X??0))*speedPlus;
  return own(p,{x:moved,y:a.y,facing:a.facing,group:g,from,frame:q.start,pose:"bisha",actionLabel:q.label,actionState:q.actionState,
   qi:a.qi-q.cost,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:damp(a.vec2X??0,(a.damping2X??0)*speedPlus/.5),damping2X:a.damping2X??0,
   casterOnly:false,cutInStart:false,cutInEnd:false,shine:false,soundFrame:null,bodyWarm:!!p.bodyArea(q.start,moved,a.y,a.facing)});
 }
 return null;
}
export function stepYinBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x,speedPlus=.5}={}){
 if(!isYinBisha(p,s)||s.pose!=="bisha")throw TypeError("Expected signed Yin Bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(!Number.isFinite(x)||!Number.isFinite(speedPlus)||speedPlus<=0)throw TypeError("Invalid Yin Bisha motion");
 const q=specs[s.group],n={...s,x:s.casterOnly?s.x:x+s.vec2X*speedPlus,vec2X:s.casterOnly?s.vec2X:damp(s.vec2X,s.damping2X*speedPlus/.5),cutInStart:false,cutInEnd:false,shine:false,soundFrame:null};
 if(animation){
  const f=++n.frame;
  if(f===q.cutIn)Object.assign(n,{casterOnly:true,cutInStart:true});
  if(f===q.endCutIn)Object.assign(n,{casterOnly:false,cutInEnd:true});
  if(q.shine.includes(f))n.shine=true;
  if(f===q.end)n.actionState=40;
  if(f===q.idle)Object.assign(n,{frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,bodyWarm:false});
  else {n.bodyWarm=!!p.bodyArea(f,n.x,n.y,n.facing);n.soundFrame=p.cueIds(f).length?f:null;}
 }
 return own(p,n);
}
export function sampleYinBisha(p,s,a,target,{animation}={}){
 if(!animation||!isYinBisha(p,s)||s.casterOnly||s.pose!=="bisha"||!s.bodyWarm||a.frame!==s.frame||a.cachedBodyFrame!==a.frame||!target)return null;
 const hitVO=hits[p.attackId(s.frame)],mark=hitVO&&p.attackArea(s.frame,a.x,a.y,a.facing),rect=mark&&stockSecondJIntersection(box(mark),box(target));
 return rect?F({hitVO,rect}):null;
}
