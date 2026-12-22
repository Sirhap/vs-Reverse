// Paint only the authored pieces this opt-in capability owns. The caller
// retains the stage camera, actor/foreground ordering, HUD and all audio.
import {isVerifiedOriginalStockIchigoGroundU} from "./original-stock-ichigo-ground-u.mjs";
import {isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {isStockGroundProjectile,STOCK_ICHIGO_GROUND_U} from "./stock-ichigo-ground-u.mjs";
import {isStockIchigoGroundUAction} from "./local-duel-actors.mjs";
import {ownsStockGetsugaChipKo} from "./stock-getsuga-chip-ko.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";

import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isIchigoGroundUGuardHit} from "./stock-ichigo-ground-u-guard.mjs";
import {isIchigoGroundUHit} from "./stock-ichigo-ground-u-hit.mjs";

function draw(ctx,actor,image,cell){
  if(!cell)throw new Error("An active source pose has no admitted original cell");
  ctx.save();
  try{
    ctx.translate(actor.renderX??actor.x,actor.renderY??actor.y);
    ctx.scale(actor.facing,1);
    ctx.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
  }finally{ctx.restore();}
}
// First-form effect_ctrler.shine(9697014), medium-quality clock. ShineEffectView
// uses additive blend above 0x7fffff, then subtracts two alpha points per wall.
export function createIchigoGroundUShine(){
  let alpha=0;
  return {
    step(cue){alpha=cue?.type==="shine"?Math.round(cue.alpha*100):Math.max(0,alpha-2);},
    draw(ctx){
      if(alpha<=5)return;
      ctx.save();
      try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=alpha/100;
        ctx.fillStyle="#93f6f6";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
    },
  };
}
export function createIchigoGroundUPainter({action,hurt,extra}={}){
  if(!isVerifiedOriginalStockIchigoGroundU(action)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||
    !isVerifiedOriginalStockNarutoGroundUExtra(extra))return null;
  return Object.freeze({
    shine:createIchigoGroundUShine(),
    // false delegates the genuine standard actor or recovered idle to the
    // existing renderer. It is never a signal to substitute a skill image.
    drawActor(ctx,actor){
      if(isStockIchigoGroundUAction(actor)){
        draw(ctx,actor,action.image,action.frame(actor.frame));return true;
      }
      const livingFly=actor.active==="ground-u-fly"&&isStockNarutoGroundUFlyState(actor.groundUFly);
      if((!livingFly&&!ownsStockGetsugaChipKo(actor.koDeath))||actor.frame===1)return false;
      const pack=[1046,1061].includes(actor.frame)?extra:hurt;
      draw(ctx,actor,pack.image,pack.find(actor.frame,actor.childFrame??0));return true;
    },
    drawProjectiles(ctx,shots=[]){
      for(const s of shots)if(isStockGroundProjectile(s)&&s.profile===STOCK_ICHIGO_GROUND_U.projectile){
        draw(ctx,s,action.projectileImage,action.projectileFrame(s.frame));
      }
    },
  });
}

// Only the owning bout's signed detached contact may emit a Type-5 spark.
export function createIchigoGroundUHitFx(media,audio,random=Math.random){
  const track=createStockHitEffectTrack(m=>m.source===679?media.readImpact(m.age):m.source===663?media.readGuard(m.age):
    media.readFloor(m.source===543?"normal-floor":"low-floor",m.age),{spliceOnExpiry:true});
  function play(id){track.cue(id);audio.play(id);}
  return Object.freeze({
    step(animation,battle,previous){
      track.advance(animation);
      if(battle.tick===previous.tick)return;
      for(const hit of battle.contacts)if(isIchigoGroundUHit(hit)){
        if(!audio.isPlaying(1)&&random()<=1)play(1);
        track.mark({source:679,...hit.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});
        play(6);track.flash();track.startShake(6,400);
      }else if(isIchigoGroundUGuardHit(hit)&&media.readGuard){
        const cue=hit.guardFx;
        track.mark({source:cue.symbolId,...hit.hitCenter,age:0,rotation:0,facing:hit.effectFacing,add:true});
        play(cue.soundId);track.flash(cue.shineAlpha);track.startShake(cue.shakeY,cue.shakeMs);
        if(hit.kind==="break"){
          // The breaking spark follows the guard, not the shot. It starts
          // on top of the defense spark, without normal hit rotation or shine.
          const br=hit.breakFx;
          track.mark({source:br.symbolId,...hit.hitCenter,age:0,rotation:0,facing:br.facing,add:true});
          play(br.soundId);track.startShakeX(br.shakeX,br.shakeMs);
        }
      }
      const actor=battle.p2;
      if(actor.groundUFly===previous.p2.groundUFly||!isStockNarutoGroundUFlyState(actor.groundUFly))return;
      for(const e of actor.groundUFlyEvents??[]){
        if(e.type!=="normal-floor"&&e.type!=="low-floor")continue;
        const cue=e.effects[0];
        track.mark({source:cue.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});
        play(cue.soundId);track.startShake(2*e.shakeY,500);
      }
    },
    draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftX:track.shiftX,shiftY:track.shiftY,witness:track.witness,
  });
}
