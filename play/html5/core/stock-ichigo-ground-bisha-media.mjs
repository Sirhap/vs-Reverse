// Signed whole effect: actor/shot, authentic boss-face movie, common flash and contact feedback.
import {loadOriginalIchigoSuperBisha} from "./original-stock-ichigo-super-bisha.mjs";
import {loadOriginalStockRukiaSuperEffects} from "./original-stock-rukia-super-effects.mjs";
import {isIchigoSuperBishaHit,isIchigoSuperBishaAction} from "./stock-ichigo-super-bisha.mjs";
import {loadOriginalIchigoUpperBisha} from "./original-stock-ichigo-upper-bisha.mjs";
import {isIchigoUpperBishaAction,isIchigoUpperBishaHit} from "./stock-ichigo-upper-bisha.mjs";
import {loadOriginalIchigoGroundBisha,isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {loadOriginalStockBishaCutIn,startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createIchigoGroundUShine} from "./stock-ichigo-ground-u-paint.mjs";
import {isIchigoGroundBishaShot,isIchigoGroundBishaAction,isIchigoGroundBishaHit} from "./stock-ichigo-ground-bisha.mjs";
const owned=new WeakSet(),cues={488:8,495:320,516:84,519:87,527:84,530:87,544:329,551:341,619:8,635:329,636:341};
export async function loadIchigoGroundBishaCombat(){
 const [art,cut,guard]=await Promise.all([loadOriginalIchigoGroundBisha(),loadOriginalStockBishaCutIn(),loadOriginalHeavyGuard()]);
 if(!art||!cut||!guard){for(const p of [art,cut,guard])p?.dispose?.();return null;}
 const [upper,superArt,superFx]=await Promise.all([loadOriginalIchigoUpperBisha(art),loadOriginalIchigoSuperBisha(),loadOriginalStockRukiaSuperEffects()]);
 const pack={art,upper,superArt,superFx,cut,guard,dispose(){if(owned.delete(pack))for(const p of [upper,superArt,superFx,art,cut,guard])p?.dispose();}};owned.add(pack);return Object.freeze(pack);
}
export function createIchigoGroundBishaMedia(p,{common,impactFrame,hitAudio,floor,getSfxGain}={}){
 if(!owned.has(p)||!isOriginalIchigoGroundBisha(p.art)||!isVerifiedOriginalKonEffects(common)||!floor?.audio[1]||!hitAudio||!impactFrame)return null;
 const {art,guard,upper,superFx}=p,superArt=superFx?p.superArt:null,superPainter=superArt?createStockBishaCutInPainter(p.cut,superArt):null,painter=createStockBishaCutInPainter(p.cut,art),shine=createIchigoGroundUShine(),track=createStockHitEffectTrack(e=>e.source===841?superFx.sample(841,e.age):e.source===663?guard.readGuard(e.age):impactFrame(e.age),{spliceOnExpiry:true});
 if(!painter)return null;
 const sounds=Object.fromEntries(Object.values(cues).map(id=>[id,art.sound(id)]));Object.assign(sounds,{1:floor.audio[1],6:hitAudio,26:guard.audio[26]});
 if(superArt){for(const [f,id] of [[674,4],[675,410],[695,432]])sounds[id]=superArt.cue(f);}
 const audio=createLocalRoundAudio(sounds,Object.keys(sounds).map(Number),{getSfxGain});
 let face=null,flash=null,activePainter=painter;
 const play=id=>{audio.play(id);track.cue(id);};
 return {art,upper,superArt,unlock:audio.unlock,dispose:audio.destroy,active:()=>!!face,
  step(anim,battle,prev){if(face)face=advanceStockBishaCutIn(face);if(flash&&anim&&++flash.age>=16)flash=null;track.advance(anim);
   const a=battle.p1,s=a.ichigoBisha,f=a.frame,advanced=prev.p1.frame!==f&&(a.active==="ichigo-ground-bisha"&&isIchigoGroundBishaAction(s,art)||a.active==="ichigo-upper-bisha"&&isIchigoUpperBishaAction(s,upper)||a.active==="ichigo-super-bisha"&&isIchigoSuperBishaAction(s,superArt));
   if(advanced&&f===674){activePainter=superPainter;face=startStockBishaCutIn(a.x,battle.p2.x,prev.camera.zoom);track.mark({source:841,x:a.x,y:a.y-50,age:0,add:true});}
   if(advanced&&(f===488||f===619)){activePainter=painter;face=startStockBishaCutIn(a.x,battle.p2.x,battle.camera.zoom);flash={age:0,x:a.x,y:a.y-50};}
   if(advanced&&(f===516||f===631||f===690))face=null;
   if(advanced&&cues[f])play(cues[f]);if(advanced&&s.sound&&a.active==="ichigo-super-bisha")play(s.sound);if(advanced&&s.shines)track.flash(.2);shine.step(advanced&&(s.shine||s.shines)?{type:"shine",alpha:.2}:null);
   for(const h of battle.contacts??[])if(isIchigoGroundBishaHit(h)||isIchigoUpperBishaHit(h)||isIchigoSuperBishaHit(h)){
    if(h.kind==="hit"){if(!audio.isPlaying(1))play(1);track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play(6);track.flash();track.startShake(6,400);}
    else{track.mark({source:663,...h.hitCenter,age:0,rotation:0,facing:h.effectFacing,add:true});play(26);track.flash(.15);track.startShake(6,400);
     if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,rotation:0,facing:battle.p2.facing,add:true});play(6);track.startShakeX(6,400);}}
   }
  },
  drawActor(ctx,a){if(a.active==="ichigo-super-bisha"&&isIchigoSuperBishaAction(a.ichigoBisha,superArt))return superArt.draw(ctx,{...a,x:a.renderX??a.x,y:a.renderY??a.y,overlayChild:a.ichigoBisha.overlayChild});if(a.active==="ichigo-upper-bisha"&&isIchigoUpperBishaAction(a.ichigoBisha,upper))return upper.draw(ctx,{...a,x:a.renderX??a.x,y:a.renderY??a.y,overlayChild:a.ichigoBisha.overlayChild});return a.active==="ichigo-ground-bisha"&&isIchigoGroundBishaAction(a.ichigoBisha,art)&&art.drawActor(ctx,{...a,x:a.renderX??a.x,y:a.renderY??a.y});},
  drawBack(ctx){return activePainter.draw(ctx,face);},
  draw(ctx,shots){for(const s of shots??[])if(isIchigoGroundBishaShot(s,art))art.drawMissile(ctx,s);
   if(flash){const row=readOriginalKonEffectFrame(common,"flash",flash.age),c=row?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}
   track.draw(ctx);
  },shine(ctx){shine.draw(ctx);track.shine(ctx,0);},shiftX:track.shiftX,shiftY:track.shiftY,
  witness:()=>({...track.witness(),face:face?[face.slot,face.frame]:null,flash:flash?.age??null})};
}
