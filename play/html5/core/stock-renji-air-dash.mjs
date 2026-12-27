// Ordinary #696 air dash, gated to the signed actor and authentic city stage.
// F32 launches at 8*2.3; F43 restores vulnerability, F46 returns to fall.
import {isOriginalRenjiAir} from "./original-stock-renji.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {stepStockGroundDash,stepStockRenjiGroundDash} from "./stock-ground-dash.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
const receipts=new WeakSet(),ground=new WeakSet();
export const isRenjiDashReceipt=r=>receipts.has(r)||ground.has(r);
export const isRenjiAirDashReceipt=r=>receipts.has(r);
export function stepRenjiAirDash(entry,a,b,input,c){
 if(entry?.id!=="renji"||!isOriginalAirDashClip(entry.renjiAirDashClip)||!isOriginalRenjiAir(entry.renjiAir)||!isOriginalArcadeCandidateDash(entry.dash,"renji")||
  a.id!=="renji"||a.slot!=="p2"||c.stage!==XIANSHI_STAGE||c.mode!==40||!a.alive||
  a.active==="dash"&&(!a.airDash||!receipts.has(a.renjiDashReceipt))||
  a.active!=="dash"&&(!a.move?.jumpState||a.renjiAirSpent||input.up||input.down||input.skill||input.super))return null;
 const n=stepStockGroundDash(a,b,input,c,{seat:2,cross:true,airOnly:true});
 if(!n)return null;receipts.add(n.dash);return {...n.actor,renjiDashReceipt:n.dash};
}

// F32 sets all three Bisha labels; F43 dashStop clears the entire set.
export function hasRenjiDashBishaGrant(a){
 const r=a?.renjiDashReceipt;
 return a?.id==="renji"&&a.slot==="p2"&&ground.has(r)&&r.phase==="motion"&&r.frame===a.frame&&a.frame>=32&&a.frame<43&&
  !a.airDash&&a.active==="dash"&&a.grounded&&a.isDashing&&a.isCross&&a.actionState===15;
}
export function endRenjiDashOnBisha(a){
 if(!hasRenjiDashBishaGrant(a))return {};
 const event=Object.freeze({type:"dash-cancel",frame:a.frame,seat:2}),r=Object.freeze({...a.renjiDashReceipt,phase:"cancel",events:Object.freeze([event])});
 ground.add(r);return {renjiDashReceipt:r,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,gravityEnabled:true,isApplyG:true};
}
export function stepRenjiGroundDash(entry,a,b,input,c){
 if(entry?.id!=="renji"||a.slot!=="p2"||!a.alive||a.active!=="dash"&&(input.skill||input.super)||
    a.active==="dash"&&!ground.has(a.renjiDashReceipt))return null;
 if(c.actionEnabled!==false&&input.super&&hasRenjiDashBishaGrant(a)&&Number.isFinite(a.qi)&&a.qi<=300&&a.qi>=(input.down?300:100))return null;
 const n=stepStockRenjiGroundDash(entry.dash,a,b,input,c);
 if(!n)return null;ground.add(n.dash);return {...n.actor,renjiDashReceipt:n.dash};
}
export function createRenjiAirDashMedia(entry,{getSfxGain}={}){
 if(!isOriginalArcadeCandidateDash(entry?.dash,"renji")||!isOriginalAirDashClip(entry.renjiAirDashClip))return null;
 const media=entry.renjiAirDashClip,dash=entry.dash,seen=new WeakSet();
 const shadow=createStockGroundDashShadow({candidatePack:dash,acceptReceipt:isRenjiDashReceipt}),audio=createLocalRoundAudio({18:dash.audio},[18],{getSfxGain});
 const read=e=>e.airborne?media.read(e.age):dash.dust(e.age);
 let effects=[],launched=0;
 return Object.freeze({unlock:audio.unlock,
  advance(animation,previous){shadow.advance(animation,previous);if(animation)effects=effects.filter(e=>{e.age++;return read(e);});},
  observe(r){if(!isRenjiDashReceipt(r)||seen.has(r))return;seen.add(r);shadow.consume(r);
   for(const e of r.events)if(e.type==="dash-launch"&&e.frame===32){effects.push({...e,age:0});audio.play(18);launched++;}},
  drawShadows(ctx){for(const cel of shadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=cel.alpha;dash.draw(ctx,cel,true);}finally{ctx.restore();}}},
  draw(ctx){for(const e of effects){const f=read(e),c=f?.cell;if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.scale(e.facing,1);ctx.drawImage(f.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}},
  read(){return {launched,effects:effects.map(e=>({source:e.airborne?365:386,frame:read(e)?.frame})),shadow:shadow.read().paintOrder.map(e=>({f:e.frame,a:e.alpha}))};},
  dispose(){audio.destroy();shadow.clear();effects=[];}});
}
