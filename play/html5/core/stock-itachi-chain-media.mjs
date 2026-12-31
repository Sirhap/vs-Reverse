import {isItachiAirDashReceipt} from "./stock-ground-dash.mjs";
import {isOriginalItachiChain,isOriginalItachiDownJ,isOriginalItachiDownU} from './original-stock-itachi.mjs';
import {isOriginalStockHeavyContact} from './original-stock-heavy-hit.mjs';
import {isOriginalTentenType6} from './original-tenten-type6.mjs';
import {isOriginalIchigoHurtVoice} from './original-stock-ichigo-hurt-voice.mjs';
import {isVerifiedOriginalNarutoJ1Fx} from './original-naruto-j1-fx.mjs';
import {createStockHitEffectTrack} from './stock-hit-effect-track.mjs';
import {createLocalRoundAudio} from './local-round-audio.mjs';
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {startStockAttachedFire,stepStockAttachedFire,drawStockAttachedFire} from "./stock-attached-fire.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
export function createItachiChainMedia(entry,fist,{getSfxGain,rng=Math.random}={}){
 const {itachiHeavyFloor:floor,itachiLaunch:launch,itachiType6:sword,itachiHeavy:heavy,itachiVoice:voice,itachiFire:fire}=entry??{};
 if(entry?.id!=='itachi'||!isOriginalLaunchImpactMedia(launch)||!isOriginalItachiChain(entry.itachiChain)||!isOriginalStockHeavyContact(heavy)||!isOriginalTentenType6(sword)||!isOriginalIchigoHurtVoice(voice)||!isVerifiedOriginalNarutoJ1Fx(fist)||!isOriginalItachiDownJ(entry.itachiDownJ)||!isOriginalStockFireImpact(fire)||!isOriginalItachiDownU(entry.itachiDownU))return null;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===365)return entry.itachiAirDashClip?.read(e.age);
  if(e.source===280||e.source===246)return readOriginalRukiaAirUFloorEffectFrame(floor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age);
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  if(e.source===507)return sword.readImpact(e.age);
  if(e.source===825)return fire.read(825,Math.max(0,e.age-1));
  const g=e.source===651?heavy:fist,cell=g.frames[Math.max(0,e.age-1)];return cell?{image:g.image??g.atlas,cell}:null;
 });
 const clone=entry.itachiDownU;
 const audio=createLocalRoundAudio({18:entry.dash.audio,19:floor.audio,113:clone.cloneSound(113),128:clone.cloneSound(128),276:clone.cloneSound(276),16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2],3:fist.audio.hit,9:heavy.audio[9],15:fire.voice,29:sword.voice,102:voice.audio[2],103:voice.audio[3]},[3,9,15,16,18,19,22,23,29,102,103,113,128,276],{getSfxGain});
 const play=n=>{audio.play(n);track.cue(n);};
 const quality=stockQualityProfile(loadStockQuality());let black=0,yellow=0,attached=null;
 return Object.freeze({unlock:audio.unlock,drawReaction(ctx,a){
  ctx.save();try{if(a.slot==="p1"&&attached&&!attached.finished)ctx.filter="brightness(0)";return drawFirstFormLaunch(ctx,a,launch);}finally{ctx.restore();}
 },step(animation,contacts,battle,prior,worldRan){
  track.advance(animation);const loss=stockShineLoss(quality,animation);black=Math.max(0,black-loss);yellow=Math.max(0,yellow-loss);
  attached=stepStockAttachedFire(attached,animation,battle.p1);
  const dash=battle.p2.itachiDash;
  if(worldRan&&dash!==prior?.p2.itachiDash&&isItachiAirDashReceipt(entry.dash,dash)){
   for(const e of dash.events)if(e.type==="dash-launch"&&e.airborne){track.mark({source:365,x:e.x,y:e.y,facing:e.facing,age:0});play(18);}
  }
  const down=battle.p2.itachiDownJ,downU=battle.p2.itachiDownU;
  if(worldRan&&(down?.spawn&&down!==prior?.p2.itachiDownJ||downU?.spawn&&downU!==prior?.p2.itachiDownU))black=16;
  if(worldRan)for(const q of battle.p2.itachiDownUClones??[]){
   if(q.cueFrame!=null&&q!==prior?.p2.itachiDownUClones?.find(old=>old.id===q.id))for(const id of clone.cloneCueIds(q.cueFrame))audio.play(id);
  }
  if(worldRan)for(const event of battle.p1.zhao3Events??[]){
   if(event.type==="victim-voice"&&!audio.isPlaying(23))play(23);
   if(event.type==="heavy-floor"){
    track.mark({source:280,x:event.x,y:event.y,age:0});
    track.mark({source:246,x:event.x,y:event.y,age:0,blendMode:"lighten"});
    track.startShake(event.shakeY*2,500);play(19);
   }
   if(event.type==="normal-floor"||event.type==="low-floor"){
    track.mark({source:event.symbol,x:event.x,y:event.y,age:0});track.startShake(event.shakeY,500);play(event.soundId);
   }
  }
  for(const h of contacts)if(h.attacker==='p2'&&h.kind==='hit'){
   const e=h.id==='k2'&&h.hitType===2?[662,3]:(h.id==='k3'||h.id==='zh21'&&h.detachedSymbol===285)&&h.hitType===3?[651,9]:(h.id==='tz'||h.id==='kj2'||h.id==='k4'||h.id==='zh1'&&h.detachedSymbol===61||h.id==='zh3'&&h.detachedSymbol===178)&&h.hitType===6?[507,29]:(h.id==="kj1"&&h.detachedSymbol===169||h.id==="zh32")&&h.hitType===7?[825,15]:null;
   if(!e)continue;
   track.mark({source:e[0],...h.hitCenter,age:0,rotation:h.hitType===7?0:Math.trunc(rng()*360),add:true});play(e[1]);
   if(h.hitType===7){yellow=20;track.startShake(6,400);attached=startStockAttachedFire(battle.p1,h.hitCenter);}
   else if(h.hitType!==2){track.flash(.2);track.startShake(6,400);}
   if(h.id!=="kj2"&&h.id!=="zh32"&&![61,169].includes(h.detachedSymbol)&&h.hitType!==2&&!audio.isPlaying(102)&&!audio.isPlaying(103)&&rng()<=.5)play(100+voice.order[Math.floor(rng()*voice.order.length)]);
  }
 },draw(ctx){track.draw(ctx);drawStockAttachedFire(ctx,fire,attached);},shine(ctx){
  track.shine(ctx);ctx.save();try{
   if(black>5){ctx.globalCompositeOperation="darken";ctx.globalAlpha=black/100;ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);}
   if(yellow>5){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=yellow/100;ctx.fillStyle="#ffff67";ctx.fillRect(0,0,800,600);}
  }finally{ctx.restore();}
 },shiftY:track.shiftY,witness:()=>({...track.witness(),blackShine:black>5?black/100:0,fireShine:yellow>5?yellow/100:0,attached:attached?{...attached}:null}),dispose:audio.destroy});
}
