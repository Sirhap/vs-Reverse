// #561 normal root F599. The cut-in advances only the caster, the atlas
// attack markers continue moving after F627 clears the command grant.
import {isOriginalKonanBisha,isOriginalKonanUpperBisha,isOriginalKonanAirBisha} from "./original-stock-konan.mjs";
import {hasKonanNormalBishaGrant,hasKonanUpperBishaGrant,retireKonanBishaSource} from "./stock-konan-first-j.mjs";
import {isKonanGroundDashReceipt,retireKonanBishaDashReceipt} from "./stock-ground-dash.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-contact-geometry.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {ownsKonanDiveBisha,retireKonanDiveBisha,enterKonanAirBisha,enterKonanSuperBisha,konanDiveBishaArt,stepKonanDiveBisha,sampleKonanDiveBisha} from "./stock-konan-diving-bisha.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
const states=new WeakMap();
const bs=Object.freeze({id:"bs",power:300,hitType:5,hitx:15,hity:-8,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
const rules=Object.freeze({
 normal:Object.freeze({start:599,cut:601,release:615,endAct:627,idle:650,label:"必杀"}),
 upper:Object.freeze({start:665,cut:668,release:681,endAct:729,idle:744,label:"上必杀"}),
 air:Object.freeze({start:750,cut:752,release:767,idle:914,label:"空中必杀"}),
 super:Object.freeze({start:787,cut:789,release:823,idle:914,label:"超必杀"})
});
export function konanBishaPack(e,kind,frame){
 if(kind==="super")return konanDiveBishaArt(e,kind,frame??787);
 const p=kind==="air"?e?.konanAirBisha:kind==="upper"?e?.konanUpperBisha:e?.konanBisha;
 return (kind==="air"?isOriginalKonanAirBisha(p):kind==="upper"?isOriginalKonanUpperBisha(p):isOriginalKonanBisha(p))?p:null;
}
export const ownsKonanBisha=(e,a)=>ownsKonanDiveBisha(e,a)||a?.id==="konan"&&a.slot==="p2"&&a.actorSymbol===561&&a.active==="konan-bisha"&&
 a.frame===a.konanBisha?.frame&&!!konanBishaPack(e,a.konanBisha.kind)&&states.get(a.konanBisha)===konanBishaPack(e,a.konanBisha.kind);
export const retireKonanBisha=(e,a)=>ownsKonanDiveBisha(e,a)?retireKonanDiveBisha(e,a):ownsKonanBisha(e,a)&&states.delete(a.konanBisha);
export const konanBishaEnded=a=>a?.frame===rules[a?.konanBisha?.kind]?.idle;
function grant(e,a,kind){
 if(a.active==="move"&&!a.move?.jumpState&&a.actionState===0&&
   (a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=22))return a.pose;
 if(a.active==="dash"&&!a.airDash&&isKonanGroundDashReceipt(e.dash,a.konanDash)&&a.konanDash.frame===a.frame&&a.konanDash.bishaGrants.includes(kind==="upper"?"up":"normal"))return "瞬步";
 if(a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&(kind==="upper"?hasKonanUpperBishaGrant(e,a.candidateJ):hasKonanNormalBishaGrant(e,a.candidateJ)))return a.actionLabel;
 return null;
}
export function stepKonanBisha(e,a,input,c){
 if(c.mode!==40||a.id!=="konan"||a.slot!=="p2"||(a.actorSymbol??561)!==561||!a.alive)return null;
 if(ownsKonanDiveBisha(e,a))return stepKonanDiveBisha(e,a,c);
 if(input.air)return enterKonanAirBisha(e,a,input,c);
 if(input.down&&!a.konanBisha)return enterKonanSuperBisha(e,a,input,c);
 const active=ownsKonanBisha(e,a),old=active?a.konanBisha:null,kind=old?.kind??(input.up?"upper":"normal"),r=rules[kind],p=konanBishaPack(e,kind);
 if(!p||!r)return null;
 if(!active&&(c.actionEnabled===false||!input.super||input.down||a.hitGap||!a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<100))return null;
 const from=active?old.from:grant(e,a,kind);
 if(!from)return null;
 if(c.paused||!old?.casterOnly&&c.worldRan===false)return active?a:null;
 const physical=old?.casterOnly?a:stepStockJumpPhysics(createStockJump("konan",{...a,isFighter:true,isAlive:true}),c);
 if(!active&&physical.inAir)return null;
 if(!active&&kind==="upper"){
  if(a.active==="candidate-j"&&!retireKonanBishaSource(a.candidateJ))return null;
  if(a.active==="dash"&&!retireKonanBishaDashReceipt(e.dash,a))return null;
 }
 const frame=(active?a.frame:r.start)+Number(c.animation);
 const n=Object.freeze({kind,frame,from,casterOnly:frame>=r.cut&&frame<r.release});
 if(old&&kind==="upper")states.delete(old);
 states.set(n,p);
 const {x,y,vec2X,vec2Y,gravity,inAir,isTouchBottom,isTouchSide,platformContact}=physical;
 return {...a,x,y,vec2X,vec2Y,gravity,inAir,isTouchBottom,isTouchSide,platformContact,grounded:!inAir,
  active:"konan-bisha",actorSymbol:561,actionLabel:r.label,actionState:frame>=r.endAct?40:12,pose:"bisha",
  frame,konanBisha:n,qi:active?a.qi:a.qi-100,candidateJ:null,konanDash:null,
  isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,isApplyG:true,gravityEnabled:true,
  vecX:0,vecY:0,dampingX:0,dampingY:0,cachedBodyFrame:kind==="upper"?(p.row(frame)?.body?frame:null):frame>=616?frame:null};
}
const edges=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleKonanBisha(e,a,b,targetBody,c){
 if(ownsKonanDiveBisha(e,a))return sampleKonanDiveBisha(e,a,b,targetBody,c);
 if(!c.animation||!ownsKonanBisha(e,a)||a.konanBisha.kind!=="normal"||!a.alive||a.frame!==a.cachedBodyFrame||b.id!=="ichigo"||b.slot!=="p1"||
    !b.alive||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false||b.cachedBodyFrame!==b.frame||!targetBody)return null;
 const box=e.konanBisha.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=box&&stockSecondJIntersection(edges(box),edges(targetBody));
 return rect?{hitVO:bs,rect,konanBisha:true}:null;
}

export function createKonanBishaPlayback(e,getSfxGain){
 const pack=e.konanBisha,upper=konanBishaPack(e,"upper"),air=konanBishaPack(e,"air"),superPack=konanBishaPack(e,"super"),superFlash=e.konanSuperFlash,painter=createStockBishaCutInPainter(e.konanCutIn,pack),airPainter=air&&createStockBishaCutInPainter(e.konanCutIn,air);
 if(!painter)return null;
 const buffers={8:getOriginalKonAudioBuffers(e.konanBishaAudio)[8],197:pack.sound(617),357:pack.sound(619),...(upper?{163:upper.sound(682),96:upper.sound(684),283:upper.sound("child20")}:{ }),...(air?{163:air.sound(768),476:air.sound(898)}:{}),...(superPack?{4:superFlash.audio,410:superPack.sound(796)}:{})};
 const audio=createLocalRoundAudio(buffers,Object.keys(buffers).map(Number),{getSfxGain}),profile=stockQualityProfile(loadStockQuality());
 let cut=null,last=null,children=new Map(),kind=null,birth=null,orange=0,white=0,flash=null,interrupted=null;
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>!!cut,
  advance(a,b,camera,animation=false){
   orange=Math.max(0,orange-stockShineLoss(profile,animation));white=Math.max(0,white-stockShineLoss(profile,animation));
   if(flash&&animation&&++flash.age>=16)flash=null;
   const nextChildren=new Map();
   for(const child of a.konanUpperBishaChildren??[]){if(child.frame===20&&children.get(child.id)!==20)audio.play(283);nextChildren.set(child.id,child.frame);}
   children=nextChildren;
   if(cut)cut=advanceStockBishaCutIn(cut);
   if(!ownsKonanBisha(e,a)){if([197,476].includes(a.konanDiveInterruptedCue)&&a.konanAirDashHurt!==interrupted){interrupted=a.konanAirDashHurt;const cue=a.konanDiveInterruptedCue;if(last!==(cue===476?898:887))audio.play(cue);}last=cut=kind=birth=null;return;}
   kind=a.konanBisha.kind;
   if(kind==="air"&&birth!==a.konanBisha.birthTick){birth=a.konanBisha.birthTick;audio.play(197);audio.play(357);orange=20;}
   if(last===a.frame)return;
   last=a.frame;const r=rules[kind];
   if(last===r.cut){cut=startStockBishaCutIn(a.x,b.x,kind==="super"?3.5:camera.zoom);if(kind==="super"){flash={x:a.x,y:a.y-50,age:0};audio.play(4);}else audio.play(8);}
   if(last===r.release)cut=null;
   if(kind==="upper"){if(last===682)audio.play(163);if(last===684)audio.play(96);}
   else if(kind==="super"){if(last===796)audio.play(410);if(last===824){audio.play(357);white=30;}if(last===887)audio.play(197);if(last===898)audio.play(476);}
   else if(kind==="air"){if(last===768)audio.play(163);if(last===898)audio.play(476);}
   else{if(last===617)audio.play(197);if(last===619)audio.play(357);}
  },
  drawBack(ctx){if(cut)(["air","super"].includes(kind)?airPainter:painter)?.draw(ctx,cut);},face:()=>cut?.frame??null,
  drawFlash(ctx){const r=flash&&superFlash.sample(flash.age),c=r?.cell;if(!c)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}},
  shine(ctx){if(orange<=5&&white<=5)return;ctx.save();try{ctx.globalCompositeOperation="lighter";for(const [alpha,color] of [[orange,"#fa6503"],[white,"#fff"]])if(alpha>5){ctx.globalAlpha=alpha/100;ctx.fillStyle=color;ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}}});
}
