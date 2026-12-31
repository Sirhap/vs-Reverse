// Normal #612 transformation and signed #894 opening, separate from actual
// stage-team replacement. The old root is never retained past F1207.
import {isOriginalToushirouWankai,isOriginalToushirouFirstJ} from "./original-stock-toushirou.mjs";
import {isOriginalToushirouWanjieMotion} from "./original-stock-toushirou-wanjie.mjs";
import {readToushirouFirstJHitVO} from "./stock-toushirou-first-j.mjs";
const freeze=Object.freeze,roots=new WeakMap(),intros=new WeakMap(),runs=new WeakMap(),used=new WeakSet();
const brand=(map,p,s,prior=null)=>(map.set(s,p),runs.set(s,prior?runs.get(prior):{}),freeze(s));
export const isToushirouWankaiClock=(p,s)=>isOriginalToushirouWankai(p)&&roots.get(s)===p;
export const isToushirouWankaiIntro=(p,s)=>isOriginalToushirouWanjieMotion(p)&&intros.get(s)===p;
export function enterToushirouWankai(p,firstJ,a,input,{enabled=true}={}){
 if(!enabled||!isOriginalToushirouWankai(p)||!isOriginalToushirouFirstJ(firstJ)||a?.id!=="toushirou"||a.actorSymbol!==612||a.slot!=="p2"||
    !a.alive||!a.grounded||a.inAir||!input?.attack||!input.jump||input.up||input.down||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<300||![1,-1].includes(a.facing))return null;
 const idle=a.active==="move"&&a.actionState===0&&a.pose==="idle";
 // Original renderWanKaiCtrl checks _doActionFrame<2 of 砍1 only.
 const earlyJ=a.active==="candidate-j"&&a.actionState===10&&a.frame===a.candidateJ?.frame&&[148,149].includes(a.frame)&&readToushirouFirstJHitVO(firstJ,a.candidateJ);
 if(!idle&&!earlyJ)return null;
 return brand(roots,p,{id:"toushirou",actorSymbol:612,slot:"p2",pose:"wankai",actionState:50,frame:1144,from:idle?"站立":"砍1",qi:a.qi-300,
   x:a.x,y:a.y,facing:a.facing,casterOnly:false,allowBeHit:false,event:null});
}
export function stepToushirouWankai(p,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isToushirouWankaiClock(p,s)||s.pose!=="wankai")throw TypeError("Expected signed #612 transform");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,frame:s.frame+Number(animation),event:null};
 if(animation)switch(n.frame){
  case 1147:n.casterOnly=true;n.event=freeze({type:"start-wankai",face:null});break;
  case 1150:n.event=freeze({type:"sound",id:610});break;
  case 1179:n.event=freeze({type:"sound-shake",id:611,x:0,y:3});break;
  case 1207:n.pose="transfer-boundary";n.event=freeze({type:"do-wankai",outerFrame:3,actorSymbol:894});break;
 }
 return brand(roots,p,n,s);
}
export function enterToushirouWankaiIntro(root,motion,s){
 if(!isToushirouWankaiClock(root,s)||s.pose!=="transfer-boundary"||s.frame!==1207||s.event?.actorSymbol!==894||
   !isOriginalToushirouWanjieMotion(motion)||used.has(runs.get(s)))return null;
 used.add(runs.get(s));
 // FighterCtrler.initMc goes to the real #894 opening, not standing.
 return brand(intros,motion,{...s,id:"toushirou_wanjie",actorSymbol:894,frame:1120,pose:"wankai-intro",
   event:freeze({type:"shine-end-shake",color:0xffffff}),casterOnly:true},s);
}
export function stepToushirouWankaiIntro(p,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isToushirouWankaiIntro(p,s)||s.pose!=="wankai-intro")throw TypeError("Expected signed #894 transform introduction");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,frame:s.frame+Number(animation),event:null};
 if(animation)switch(n.frame){
  case 1122:n.event=freeze({type:"sound",id:666});break;
  case 1123:n.event=freeze({type:"sound",id:827});break;
  case 1166:n.event=freeze({type:"sound",id:828});break;
  case 1168:n.casterOnly=false;n.event=freeze({type:"end-wankai"});break;
  case 1187:Object.assign(n,{pose:"idle",frame:1,actionState:0,allowBeHit:true,event:freeze({type:"idle"})});break;
 }
 return brand(intros,p,n,s);
}
