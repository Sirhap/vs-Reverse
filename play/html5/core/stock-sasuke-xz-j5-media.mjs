import {isOriginalSasukeXzJ5} from "./original-stock-sasuke-xz.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {findOriginalIchigoZhao3HurtCell,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
export function createSasukeXzJ5Media(entry,j4,{getSfxGain}={}){
 if(!j4||!isOriginalSasukeXzJ5(entry?.j5)||!isOriginalStockFireImpact(entry.j5Fire)||
  !isVerifiedOriginalIchigoZhao3Hurt(entry.j5Fly)||!isVerifiedOriginalGroundKoArt(entry.j5Ko))return null;
 const floor=entry.j4Impact.floor,firePack=entry.j5Fire,track=createStockHitEffectTrack(e=>e.source===825?
  e.age<22?firePack.read(825,Math.max(0,e.age-1)):null:floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 const sound=createLocalRoundAudio({15:firePack.voice,16:floor.audio[16],22:floor.audio[22]},[15,16,22],{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality());
 let attached=null,shine=0,voicePlayed=null;
 const tinted=a=>a?.slot==="p1"&&!!attached&&!attached.finished;
 function drawCell(ctx,frame,x,y,d,black=false){
  const c=frame.cell;ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);if(black)ctx.filter="brightness(0)";
   ctx.drawImage(frame.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);
  }finally{ctx.restore();}
 }
 return Object.freeze({unlock:()=>sound.unlock(),tinted,step(animation,receipt,battle){
  track.advance(animation);shine=Math.max(0,shine-stockShineLoss(quality,animation));
  const v=battle.p1;
  if(attached){
   if(!attached.finished&&[0,23,24].includes(v.actionState)){attached.finished=true;attached.next=13;}
   if(!attached.finished){attached.x=v.x;attached.y=v.y;}
   if(animation){if(!attached.finished&&attached.next===12)attached.next=1;
    if(attached.next>=23)attached=null;else{attached.display=attached.next;attached.next++;}}
  }
  if(receipt.worldRan)for(const e of v.zhao3Events??[]){
   if(e.type==="victim-voice"){voicePlayed=j4.playFlyVoice();continue;}
   if(e.type!=="normal-floor"&&e.type!=="low-floor")continue;
   track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);sound.play(e.soundId);track.cue(e.soundId);
  }
  for(const h of receipt.contacts)if(h.detachedSymbol===166&&h.id==="k5"&&h.hitType===7){
   track.mark({source:825,...h.hitCenter,age:0,rotation:0,add:true});track.startShake(6,400);sound.play(15);track.cue(15);
   attached={display:0,next:0,finished:false,x:v.x,y:v.y};shine=20;
  }
 },drawReaction(ctx,a){
  if(a.active!=="zhao3-fly"||a.slot!=="p1")return false;
  const fly=findOriginalIchigoZhao3HurtCell(entry.j5Fly,a.frame,a.childFrame);
  const row=entry.j5Ko.actor.ichigo.find(c=>c.frame===a.frame);
  const frame=fly?{image:entry.j5Fly.image,cell:fly}:row?{image:entry.j5Ko.images.ichigo,cell:row}:null;
  if(!frame)return false;drawCell(ctx,frame,a.renderX??a.x,a.renderY??a.y,a.facing,tinted(a));return true;
 },draw(ctx,battle){
  for(const shot of battle.p2.xzShots??[])if(!entry.j5.drawDetached(ctx,shot.frame,shot.x,shot.y,shot.facing))throw Error("Missing detached source #166");
  track.draw(ctx);if(attached){const f=firePack.read(73,attached.display);if(f){ctx.save();try{ctx.globalCompositeOperation="lighter";drawCell(ctx,f,attached.x,attached.y,1);}finally{ctx.restore();}}}
 },shine(ctx){
  if(shine<=0)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#ffff67";ctx.globalAlpha=shine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
 },shiftY:track.shiftY,witness:()=>({...track.witness(),attached:attached?{...attached,tinted:!attached.finished}:null,shine:shine/100,voicePlayed}),dispose:()=>sound.destroy()});
}
