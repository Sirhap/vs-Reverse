// The original fighter remains in its seat when FighterCtrler.doWanKai
// advances the outer movie to F3. Only the inner FighterMC is replaced.
import {claimSasukeWankaiHandoff} from "./stock-sasuke-wankai.mjs";
import {isOriginalSasukeZyMotion} from "./original-stock-sasuke-zy.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(source,s)=>{owned.set(s,source);return F(s);};
export const isSasukeCurseOpening=(p,s)=>isOriginalSasukeZyMotion(p)&&owned.get(s)===p;
export function acceptSasukeCurseOpening(oldPack,old,newPack){
 if(!isOriginalSasukeZyMotion(newPack)||!claimSasukeWankaiHandoff(oldPack,old))return null;
 // F3 MainTimeline defines speed=10,jumpPower=15,heavy=3,defenseType=1
 // before calling initMc. _doingWankai sends this new movie to 开场, not idle.
 return own(newPack,{id:"sasuke_zy",outerFrame:3,actorSymbol:966,actionLabel:"开场",actionState:50,pose:"opening",frame:886,
  x:old.x,y:old.y,facing:old.facing,qi:old.qi,casterOnly:true,allowBeHit:false,childFrame:1,bodyWarm:false,event:null});
}
export function stepSasukeCurseOpening(p,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isSasukeCurseOpening(p,s)||s.pose!=="opening")throw TypeError("Expected live #966 transformation opening");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,event:null};
 if(animation){
  n.frame++;n.childFrame++;
  if(n.frame===887)n.event=F({type:"shake",x:0,y:3});
  if(n.frame===902)n.event=F({type:"sounds",buffers:p.sounds(902)});
  if(n.frame===904)n.event=F({type:"end-shake"});
  if(n.frame===906)n.event=F({type:"shine",color:0xffffff});
  if(n.frame===922){n.casterOnly=false;n.event=F({type:"end-wankai"});}
  if(n.frame===938)Object.assign(n,{actionLabel:"站立",actionState:0,pose:"idle",frame:1,childFrame:3,bodyWarm:true,allowBeHit:true,event:F({type:"curse-idle",callback:938})});
 }return own(p,n);
}
