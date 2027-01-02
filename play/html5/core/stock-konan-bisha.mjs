// #561 normal root F599. The cut-in advances only the caster, the atlas
// attack markers continue moving after F627 clears the command grant.
import {isOriginalKonanBisha} from "./original-stock-konan.mjs";
import {hasKonanNormalBishaGrant} from "./stock-konan-first-j.mjs";
import {isKonanGroundDashReceipt} from "./stock-ground-dash.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-contact-geometry.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
const states=new WeakMap();
const bs=Object.freeze({id:"bs",power:300,hitType:5,hitx:15,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export const ownsKonanBisha=(e,a)=>isOriginalKonanBisha(e?.konanBisha)&&a.id==="konan"&&a.slot==="p2"&&a.actorSymbol===561&&
 a.active==="konan-bisha"&&a.frame===a.konanBisha?.frame&&states.get(a.konanBisha)===e.konanBisha;
function grant(e,a){
 if(a.active==="move"&&!a.move?.jumpState&&a.actionState===0&&
   (a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=22))return a.pose;
 if(a.active==="dash"&&!a.airDash&&isKonanGroundDashReceipt(e.dash,a.konanDash)&&a.konanDash.frame===a.frame&&a.konanDash.bishaGrants.includes("normal"))return "瞬步";
 if(a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasKonanNormalBishaGrant(e,a.candidateJ))return a.actionLabel;
 return null;
}
export function stepKonanBisha(e,a,input,c){
 if(!isOriginalKonanBisha(e?.konanBisha)||c.mode!==40||a.id!=="konan"||a.slot!=="p2"||(a.actorSymbol??561)!==561||!a.alive)return null;
 const active=ownsKonanBisha(e,a),old=active?a.konanBisha:null;
 if(!active&&(c.actionEnabled===false||!input.super||input.down||input.up||a.hitGap||!a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<100))return null;
 const from=active?old.from:grant(e,a);
 if(!from)return null;
 if(c.paused||!old?.casterOnly&&c.worldRan===false)return active?a:null;
 const physical=old?.casterOnly?a:stepStockJumpPhysics(createStockJump("konan",{...a,isFighter:true,isAlive:true}),c);
 if(!active&&physical.inAir)return null;
 const frame=(active?a.frame:599)+Number(c.animation);
 const n=Object.freeze({frame,from,casterOnly:frame>=601&&frame<615});
 states.set(n,e.konanBisha);
 const {x,y,vec2X,vec2Y,gravity,inAir,isTouchBottom,isTouchSide,platformContact}=physical;
 return {...a,x,y,vec2X,vec2Y,gravity,inAir,isTouchBottom,isTouchSide,platformContact,grounded:!inAir,
  active:"konan-bisha",actorSymbol:561,actionLabel:"必杀",actionState:frame>=627?40:12,pose:"bisha",
  frame,konanBisha:n,qi:active?a.qi:a.qi-100,candidateJ:null,konanDash:null,
  isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,isApplyG:true,gravityEnabled:true,
  vecX:0,vecY:0,dampingX:0,dampingY:0,cachedBodyFrame:frame>=616?frame:null};
}
const edges=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleKonanBisha(e,a,b,targetBody,c){
 if(!c.animation||!ownsKonanBisha(e,a)||!a.alive||a.frame!==a.cachedBodyFrame||b.id!=="ichigo"||b.slot!=="p1"||
    !b.alive||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false||b.cachedBodyFrame!==b.frame||!targetBody)return null;
 const box=e.konanBisha.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=box&&stockSecondJIntersection(edges(box),edges(targetBody));
 return rect?{hitVO:bs,rect,konanBisha:true}:null;
}

export function createKonanBishaPlayback(e,getSfxGain){
 const pack=e.konanBisha,painter=createStockBishaCutInPainter(e.konanCutIn,pack);
 if(!painter)return null;
 const audio=createLocalRoundAudio({8:getOriginalKonAudioBuffers(e.konanBishaAudio)[8],197:pack.sound(617),357:pack.sound(619)},[8,197,357],{getSfxGain});
 let cut=null,last=null;
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>!!cut,
  advance(a,b,camera){
   if(cut)cut=advanceStockBishaCutIn(cut);
   if(!ownsKonanBisha(e,a)){last=cut=null;return;}
   if(last===a.frame)return;
   last=a.frame;
   if(last===601){cut=startStockBishaCutIn(a.x,b.x,camera.zoom);audio.play(8);}
   if(last===615)cut=null;
   if(last===617)audio.play(197);
   if(last===619)audio.play(357);
  },
  drawBack(ctx){if(cut)painter.draw(ctx,cut);},face:()=>cut?.frame??null});
}
