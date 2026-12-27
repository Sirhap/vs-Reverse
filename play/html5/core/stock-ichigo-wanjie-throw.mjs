// Original external F3/#1168. Throws require the original facing, body-gap and y-gap gate.
import {isOriginalIchigoWanjieThrow} from "./original-stock-ichigo-wanjie.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,v)=>{const s=F(v);owned.set(s,p);return s;};
const v=(id,power,hitType,hitx,hurtTime,hurtType)=>F({id,power,hitType,hitx,hity:0,hurtTime,hurtType,isBreakDef:hitType===11});
const throws=F({461:v("sh1",0,11,0,1000,0),466:v("sh12",50,3,5,1000,0),490:v("sh2",0,11,0,1000,0),496:v("sh22",150,6,3,0,1)});
const byFrame=f=>f>=461&&f<=462?throws[461]:f>=466&&f<=467?throws[466]:f>=490&&f<=491?throws[490]:f>=496&&f<=498?throws[496]:null;
export const isIchigoWanjieThrow=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieThrow(p);
export function readBankaiThrowRelation(a,b,bodyA,bodyB){
 if(!a?.alive||!b?.alive||b.actionState===21||Math.abs(a.y-b.y)>=1||!bodyA||!bodyB||![a.x,a.y,b.x,b.y].every(Number.isFinite))return false;
 if(bodyA.x<bodyB.x)return a.facing===1&&bodyB.x-bodyA.x-bodyA.width<2;
 return a.facing===-1&&bodyA.x-bodyB.x-bodyB.width<2;
}
export function enterIchigoWanjieThrow(p,a,b,input,{bodyA,bodyB,enabled=true,worldRan=true}={}){
 if(!isOriginalIchigoWanjieThrow(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!a.grounded||a.inAir||a.active!=="move"||a.actionState!==0||
   !["idle","walk"].includes(a.pose)||a.move?.jumpState||!input||!(input.left||input.right)||Boolean(input.attack)===Boolean(input.skill)||input.up||input.down||input.jump||input.super||input.dash||!readBankaiThrowRelation(a,b,bodyA,bodyB))return null;
 const kind=input.skill?2:1;
 return own(p,{kind,frame:kind===1?460:489,x:a.x,y:a.y,facing:a.facing,pose:"attack",actionLabel:kind===1?"摔1":"摔2",actionState:11,qiDelta:0,velocity:null,damping:null,shadow:false,cues:F([])});
}
export function stepIchigoWanjieThrow(p,s,{animation=false,worldRan=true,x=s?.x,y=s?.y}={}){
 if(!isIchigoWanjieThrow(s,p)||s.pose==="idle"||![x,y].every(Number.isFinite))return null;if(!worldRan)return s;
 const f=s.frame+Number(animation),end=f===(s.kind===1?476:515);
 return own(p,{...s,x,y,frame:end?1:f,pose:end?"idle":"attack",actionState:end?0:11,actionLabel:end?"站立":s.actionLabel,
  qiDelta:animation?(f===461?10:f===490?20:0):0,velocity:animation&&(f===465||f===494)?(f===465?12:48)*s.facing:null,
  damping:animation?(f===465?2.4:f===499?6:null):null,shadow:s.kind===2&&f>=494&&f<506,
  cues:F(animation?f===465?[794,319]:f===495?[761]:f===496?[867]:[]:[])});
}
export const readIchigoWanjieThrowHitVO=(p,s)=>isIchigoWanjieThrow(s,p)&&s.pose!=="idle"?byFrame(s.frame):null;

const flyHits=new WeakMap();
export function bindBankaiThrowFly(p,s,h,v){if(!isIchigoWanjieThrow(s,p)||readIchigoWanjieThrowHitVO(p,s)!==h.hitVO||h.id!=="sh22")return null;flyHits.set(h,v);return h;}
export const isBankaiThrowFlyHit=(h,v)=>flyHits.has(h)&&flyHits.get(h)===v;
