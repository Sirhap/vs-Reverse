// Ordinary #696 air dash, gated to the signed actor and authentic city stage.
// F32 launches at 8*2.3; F43 restores vulnerability, F46 returns to fall.
import {isOriginalRenjiAir} from "./original-stock-renji.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {stepStockGroundDash} from "./stock-ground-dash.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
const receipts=new WeakSet();
export const isRenjiAirDashReceipt=r=>receipts.has(r);
export function stepRenjiAirDash(entry,a,b,input,c){
 if(entry?.id!=="renji"||!isOriginalAirDashClip(entry.renjiAirDashClip)||!isOriginalRenjiAir(entry.renjiAir)||!isOriginalArcadeCandidateDash(entry.dash,"renji")||
  a.id!=="renji"||a.slot!=="p2"||c.stage!==XIANSHI_STAGE||c.mode!==40||!a.alive||
  a.active!=="dash"&&(!a.move?.jumpState||a.renjiAirSpent||input.up||input.down||input.skill||input.super))return null;
 const n=stepStockGroundDash(a,b,input,c,{seat:2,cross:true,airOnly:true});
 if(!n)return null;receipts.add(n.dash);return {...n.actor,renjiDashReceipt:n.dash};
}

export function createRenjiAirDashMedia(entry,{getSfxGain}={}){
 if(!isOriginalArcadeCandidateDash(entry?.dash,"renji")||!isOriginalAirDashClip(entry.renjiAirDashClip))return null;
 const media=entry.renjiAirDashClip,dash=entry.dash,seen=new WeakSet();
 const shadow=createStockGroundDashShadow({candidatePack:dash,acceptReceipt:isRenjiAirDashReceipt}),audio=createLocalRoundAudio({18:dash.audio},[18],{getSfxGain});
 let effects=[],launched=0;
 return Object.freeze({unlock:audio.unlock,
  advance(animation,previous){shadow.advance(animation,previous);if(animation)effects=effects.filter(e=>media.read(++e.age));},
  observe(r){if(!isRenjiAirDashReceipt(r)||seen.has(r))return;seen.add(r);shadow.consume(r);
   for(const e of r.events)if(e.type==="dash-launch"&&e.frame===32&&e.airborne){effects.push({...e,age:0});audio.play(18);launched++;}},
  drawShadows(ctx){for(const cel of shadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=cel.alpha;dash.draw(ctx,cel,true);}finally{ctx.restore();}}},
  draw(ctx){for(const e of effects){const f=media.read(e.age),c=f?.cell;if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(f.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}},
  read(){return {launched,effects:effects.map(e=>({source:365,frame:media.read(e.age)?.frame})),shadow:shadow.read().paintOrder.map(e=>({f:e.frame,a:e.alpha}))};},
  dispose(){audio.destroy();shadow.clear();effects=[];}});
}
