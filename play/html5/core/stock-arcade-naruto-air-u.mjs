import {isOriginalNarutoOneTailAirU} from "./original-naruto-one-tail-air.mjs";
import {isOriginalNarutoFourTailAirU} from "./original-naruto-four-tail-air-u.mjs";
// #737 modern 跳招, 跳招2 and 跳招3. Source floor callback replaces the
// looping dive with its authored landing; no obsolete F101 or normal land cel.
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsArcadeNarutoAirJ} from "./stock-arcade-naruto-air-j.mjs";
import {isOriginalNarutoAirU} from "./original-naruto-air-u.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const f=Object.freeze,owners=new WeakMap(),own=(s,m,p)=>{s=f(s);owners.set(s,{m,p});return s;};
export const ownsArcadeNarutoAirU=(s,m,p)=>{const v=owners.get(s);return !!v&&v.m===m&&(!p||v.p===p)&&isOriginalNarutoAirU(v.p);};
export function canEnterArcadeNarutoAirU(a,input,enabled,mission){
 const j=a.move?.jumpState;
 const link=a.active==="naruto-air-j"&&ownsArcadeNarutoAirJ(a.airJState,mission)&&a.airJState.phase==="air-j"&&a.frame>=92&&a.frame<=95;
 const direct=a.active==="move"&&a.pose==="jump"&&a.airJSpent!==true&&j?.fighter==="naruto"&&j.frame===a.frame&&["rise","midair","descent","fall"].includes(j.phase);
 // F92 grants skillAIR alone, so held J matters only for the neutral route.
 return enabled&&a.alive&&a.inAir&&(link||direct&&!input.attack)&&input.skill===true&&!["super","dash","assist","jump"].some(k=>input[k]);
}
export function stepArcadeNarutoAirU(pack,mission,a,{enter=false,animation=false,stage,camera,speedPlus=.5}={}){
 if(!isOriginalNarutoAirU(pack)||!isArcadeNarutoPlayer(a,mission))return null;
 const prior=enter?(a.active==="naruto-air-j"?a.airJState:a.move?.jumpState):a.airUState;
 if(!prior||!enter&&!ownsArcadeNarutoAirU(prior,mission,pack))return null;
 let s={...stepStockJumpPhysics({...prior,x:a.x,y:a.y,vec2X:a.vec2X??prior.vec2X,vec2Y:a.vec2Y??prior.vec2Y,damping2X:a.damping2X??prior.damping2X,damping2Y:a.damping2Y??prior.damping2Y},{stage,camera,speedPlus}),soundId:null,landed:false,looped:false,qi:a.qi};
 if(enter){
  if(!s.inAir)return null;
  Object.assign(s,{phase:"air-u",frame:108,actionState:11,jumpTimes:0,jumping:false,falling:false,controllerOnFloor:false,jumpGranted:false,quickJumpGranted:false,jumpRegrantDelay:0,landingGrant:false,
   vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,airHitTimes:0,shadow:false,childFrame:0});
 }
 if(s.phase==="air-u"&&!s.inAir&&s.landingGrant){
  // FighterMcCtrler.touchFloor uses the live grant and spends the old
  // vector already applied by physics before doAction resets it.
  Object.assign(s,{phase:"air-u-land",frame:121,controllerOnFloor:true,airHitTimes:1,jumpTimes:2,vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,landed:true});
 }
 if(animation){
  const n=++s.frame;
  if(s.phase==="air-u"){
   if(n===109){s.qi=Math.min(300,s.qi+5);Object.assign(s,{landingGrant:true,isApplyG:true,vecX:-4*s.facing,vecY:-4,dampingX:0,dampingY:0,shadow:true,soundId:84});}
   else if(n===111)Object.assign(s,{vecX:16*s.facing,vecY:12,dampingX:0,dampingY:0});
   else if(n===119){s.frame=113;s.looped=true;}
  }else if(n===126)Object.assign(s,{phase:"idle",frame:1,actionState:0,vecX:0,vecY:0,shadow:false});
 }
 return own(s,mission,pack);
}

// Same source three-animation capture and alpha decay as the ground shadow.
export function createNarutoAirUShadow(pack){
 const fourTail=isOriginalNarutoFourTailAirU(pack),oneTail=isOriginalNarutoOneTailAirU(pack);if(!fourTail&&!oneTail&&!isOriginalNarutoAirU(pack))return null;
 const isOn=a=>oneTail?a.active==="naruto-yw-air-u"&&a.oneAirState?.shadow:fourTail?a.active==="naruto-sw-air-u"&&a.fourAirUState?.shadow:a.active==="naruto-air-u"&&a.airUState?.shadow;
 let active=false,retained=false,counter=0,shadows=[];
 return f({
  advance(animation,a){if(!animation||!retained)return;if(!active&&!shadows.length){retained=false;return;}
   if(active&&counter++>1){counter=0;if(isOn(a)&&pack.frame(a.frame))shadows.push({frame:a.frame,x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8});}
   for(let i=0;i<shadows.length;i++){shadows[i].alpha-=.1;if(shadows[i].alpha<=0)shadows.splice(i,1);}
  },
  observe(a){const on=isOn(a);if(on&&!active){if(!retained)counter=0;active=retained=true;}else if(!on)active=false;},
  draw(ctx){for(const e of [...shadows].reverse()){ctx.save();try{ctx.globalAlpha=e.alpha;ctx.imageSmoothingEnabled=false;pack.draw(ctx,e.frame,e.x,e.y,e.facing,{shadowed:true});}finally{ctx.restore();}}},
  read:()=>f({active,shadows:shadows.map(x=>({...x}))}),clear(){active=retained=false;shadows=[];counter=0;}
 });
}
