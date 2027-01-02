import {isKenshinAirDashReceipt} from "./stock-ground-dash.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {startStockAttachedFire,stepStockAttachedFire,drawStockAttachedFire} from "./stock-attached-fire.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {createStockPoseShadow} from "./stock-pose-shadow.mjs";
import {isOriginalKenshinAir,isOriginalKenshinDownJ} from "./original-stock-kenshin.mjs";

// The landing shines are authored even on a miss. Only tz contact starts fire.
export function createKenshinAirMedia(entry,{getSfxGain}){
 if(!isOriginalKenshinAir(entry?.kenshinAir))return null;
 const {kenshinFire:fire,kenshinLaunch:launch}=entry;
 if(!isOriginalStockFireImpact(fire)||!isOriginalLaunchImpactMedia(launch))return null;
 const track=createStockHitEffectTrack(e=>e.source===386?entry.dash.dust(e.age):e.source===365?entry.kenshinAirDashClip.read(e.age):e.source===825?fire.read(825,Math.max(0,e.age-1)):
  launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 const sound=createLocalRoundAudio({18:entry.dash.audio,15:fire.voice,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]},[15,16,18,22,23],{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality());
 const seen=new WeakSet();
 const shadow=isOriginalKenshinDownJ(entry.kenshinDownJ)?createStockPoseShadow(
  a=>a?.active==="candidate-j"&&a.candidateJ?.shadow===true,()=>0,
  (ctx,a)=>entry.kenshinDownJ.draw(ctx,a.frame,a.x,a.y,a.facing,0,true)):null;
 let attached=null,flashes=[],previous=null,previousJ=null,previousActor=null;
 const flash=(color,alpha)=>flashes.push({color,alpha});
 return Object.freeze({
  unlock:()=>sound.unlock(),
  step(animation,receipt,battle){
   const v=battle.p1,s=battle.p2.kenshinAir;
   track.advance(animation);
   const dash=battle.p2.kenshinDash;
   if(receipt.worldRan&&isKenshinAirDashReceipt(dash,entry)&&!seen.has(dash)){
    seen.add(dash);
    for(const e of dash.events)if(e.type==="dash-effect"&&e.airborne&&e.frame===28){
     track.mark({source:365,x:e.x,y:e.y,facing:e.facing,age:0});sound.play(18);track.cue(18);
    }
   }
   attached=stepStockAttachedFire(attached,animation,v);
   const loss=stockShineLoss(quality,animation);
   if(loss)flashes=flashes.map(f=>({...f,alpha:f.alpha-loss})).filter(f=>f.alpha>5);
   if(receipt.worldRan&&s?.shine&&s!==previous){flash(0xffffff,30);flash(12605448,20);}
   previous=s;
   shadow?.advance(animation,previousActor);shadow?.observe(previousActor,battle.p2);previousActor=battle.p2;
   const j=battle.p2.candidateJ;
   if(receipt.worldRan&&j?.dashCue&&j!==previousJ){track.mark({source:386,x:j.x,y:j.y,facing:j.facing,age:0});sound.play(18);track.cue(18);}
   if(receipt.worldRan&&j?.shine&&j!==previousJ)flash(j.actionLabel==="砍技12"?4737096:4830463,16); // ShineEffectView darken multiplies 0.2 by 0.8
   previousJ=j;
   for(const h of receipt.contacts??[]){
    if(h.kind!=="hit"||h.attacker!=="p2"||h.id!=="tz"||h.hitType!==7)continue;
    track.mark({source:825,...h.hitCenter,age:0,add:true});
    sound.play(15);track.cue(15);track.startShake(6,400);flash(16777063,20);
    attached=startStockAttachedFire(v,h.hitCenter);
   }
   if(receipt.worldRan)for(const e of v.zhao3Events??[]){
    if(e.type==="victim-voice"&&!sound.isPlaying(23))sound.play(23);
    if(e.type==="normal-floor"||e.type==="low-floor"){
     track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);
     sound.play(e.soundId);track.cue(e.soundId);
    }
   }
  },
  drawShadows(ctx){shadow?.draw(ctx);},witness:()=>({dash:track.witness(),shadow:shadow?.read()}),
  draw(ctx){track.draw(ctx);drawStockAttachedFire(ctx,fire,attached);},
  drawReaction(ctx,a){
   if(a.slot!=="p1"||a.active!=="zhao3-fly")return false;
   ctx.save();try{
    if(attached&&!attached.finished)ctx.filter="brightness(0)";
    return drawFirstFormLaunch(ctx,a,launch);
   }finally{ctx.restore();}
  },
  shine(ctx){
   for(const {color,alpha} of flashes){
    ctx.save();try{
     ctx.globalCompositeOperation=color>0x7fffff?"lighter":"darken";ctx.globalAlpha=alpha/100;
     ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);
    }finally{ctx.restore();}
   }
  },
  shiftY:()=>track.shiftY(),dispose:()=>sound.destroy()
 });
}
