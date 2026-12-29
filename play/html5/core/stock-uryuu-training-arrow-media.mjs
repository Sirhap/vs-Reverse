import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isOriginalUryuuArrowCombat} from "./original-uryuu-arrow-combat.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Original Type4 XG_mfdj #690 ADD, random rotation, snd_hit2 #3,
// 10 visible source cels and remove before F11, no heavy victim voice.
export function createUryuuTrainingArrowMedia(entry,narutoFx,{getSfxGain,random=Math.random}={}){
 if(entry?.id!=="uryuu"||!isOriginalUryuuArrowCombat(entry.arrowCombat)||!isVerifiedOriginalNarutoJ1Fx(narutoFx)||typeof random!=="function")return null;
 const {arrow,magic}=entry.arrowCombat,launch=entry.uryuuLaunch,heavy=entry.uryuuHeavy,voice=entry.uryuuVoice,rainType6=entry.uryuuRainType6,track=createStockHitEffectTrack(e=>{
  if(e.guardType===2){const p=entry.uryuuGuard,cell=p.layout.contact[Math.max(1,e.age)-1];return cell?{image:p.images.contact,cell}:null;}
  if(e.source===397)return entry.uryuuCatchFx.read(e.age);
  if(e.source===280||e.source===246)return readOriginalRukiaAirUFloorEffectFrame(entry.uryuuHeavyFloor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age);
  if(e.source===507)return rainType6.readImpact(e.age);
  if(e.source===386)return entry.dash.dust(e.age);
  if(e.source===651){const c=heavy.frames[Math.max(0,e.age-1)];return c?{image:heavy.image,cell:c}:null;}
  if(e.source===679)return launch.impact.read(e.age);
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  const c=magic.frames[Math.max(0,e.age-1)];return c?{image:magic.image,cell:c}:null;
 });
 const sound=createLocalRoundAudio({...(entry.uryuuGuard?{14:entry.uryuuGuard.audio.contact}:{}),...(entry.uryuuHeavyFloor?{19:entry.uryuuHeavyFloor.audio}:{}),... (entry.uryuuCatchFx?{25:entry.uryuuCatchFx.audio}:{}),3:narutoFx.audio.hit,...(launch?{6:launch.impact.audio,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]}:{}),...(heavy&&voice?{9:heavy.audio[9],31:voice.audio[2],32:voice.audio[3]}:{}),...(entry.uryuuDownJ?{18:entry.dash.audio}:{}),...(entry.uryuuRainArrow?{29:rainType6.voice,61:entry.uryuuRainArrow.sound(8)}:{})},[3,...(entry.uryuuGuard?[14]:[]),...(entry.uryuuHeavyFloor?[19]:[]),...(entry.uryuuCatchFx?[25]:[]),...(launch?[6,16,22,23]:[]),...(heavy&&voice?[9,31,32]:[]),...(entry.uryuuDownJ?[18]:[]),...(entry.uryuuRainArrow?[29,61]:[])],{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality());let gray=0,lastShine=null,stamps=[],shadowCounter=0,lastDash=null;
 return Object.freeze({
  unlock:()=>sound.unlock(),
  step(animation,contacts,battle,worldRan,previous){
   for(const h of contacts)if(entry.uryuuGuard&&h.attacker==="p1"&&h.target==="p2"&&h.id==="k1"&&h.effectType===2&&["block","break"].includes(h.kind)){
    track.mark({source:571,guardType:2,...h.hitCenter,age:0,add:true,facing:h.facing});track.cue(14);sound.play(14);
    if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,add:true,facing:battle.p2.facing});track.startShakeX(6,400);track.cue(6);sound.play(6);}
   }
   if(entry.uryuuDownJ&&animation){
    const a=previous?.p2,source=a?.uryuuDownJ;
    if(source?.shadow&&shadowCounter++>1){
     shadowCounter=0;
     if(entry.uryuuDownJ.row(a.frame)?.paint.length){
      const canvas=document.createElement("canvas");canvas.width=canvas.height=512;const ctx=canvas.getContext("2d",{willReadFrequently:true});
      entry.uryuuDownJ.draw(ctx,a.frame,256,300,1);
      const pixels=ctx.getImageData(0,0,512,512),data=pixels.data;
      for(let i=0;i<data.length;i+=4)if(data[i+3]){data[i+1]=Math.min(255,data[i+1]+150);data[i+2]=255;}
      ctx.putImageData(pixels,0,0);stamps.push({canvas,frame:a.frame,x:a.x,y:a.y,facing:a.facing,alpha:.8});
     }
    }
    for(let i=0;i<stamps.length;i++){stamps[i].alpha-=.1;if(stamps[i].alpha<=0)stamps.splice(i,1);}
   }
   track.advance(animation);gray=Math.max(0,gray-stockShineLoss(quality,animation));
   const down=battle?.p2?.uryuuDownJ;
   if(worldRan&&down?.event==="dash-shadow"&&down!==lastDash){
    lastDash=down;if(!stamps.length)shadowCounter=0;
    track.mark({source:386,x:down.x,y:down.y,facing:down.facing,age:0});track.cue(18);sound.play(18);
   }
   const source=battle?.p2?.uryuuUpU;if(source?.shine===11382189&&source!==lastShine){gray=20;lastShine=source;}
   if(worldRan&&entry.uryuuRainArrow)for(const a of battle?.p2?.uryuuRain??[]){
    if(a.event==="land-shake")track.startShake(6,0);
    if(a.soundFrame===8){track.cue(61);sound.play(61);}
   }
   if(worldRan&&(battle?.p2?.uryuuArrows??[]).some(a=>a.floorEvent))track.startShake(1,200);
   for(const c of contacts)if(c.attacker==="p2"&&(c.detachedArrow===true||c.id==="cbs2"&&battle.p2.uryuuBisha?.kind==="super")&&c.hitType===4){
    track.mark({source:690,...c.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});
    sound.play(3);track.cue(3);
   }
   if(entry.uryuuCatchFx)for(const c of contacts)if(c.attacker==="p2"&&c.kind==="hit"&&["sh1","sh2"].includes(c.id)&&c.hitType===11){track.mark({source:397,...c.hitCenter,age:0});sound.play(25);track.cue(25);}
   if(heavy&&voice)for(const c of contacts)if(c.attacker==="p2"&&c.kind==="hit"&&["kj2","sh12"].includes(c.id)&&c.hitType===3){
    track.mark({source:651,...c.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});track.cue(9);sound.play(9);track.flash(.2);track.startShake(6,400);
    if(!sound.isPlaying(31)&&!sound.isPlaying(32)&&random()<=.5)sound.play(voice.order[Math.floor(random()*voice.order.length)]===2?31:32);
   }
   if(rainType6)for(const c of contacts)if(c.attacker==="p2"&&c.kind==="hit"&&c.detachedSymbol===207){
    const type=c.hitType===6?{symbol:507,cue:29}:c.hitType===5?{symbol:679,cue:6}:null;if(!type)continue;
    track.mark({source:type.symbol,...c.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});sound.play(type.cue);track.cue(type.cue);track.flash(.2);track.startShake(6,400);
    if(voice&&!sound.isPlaying(31)&&!sound.isPlaying(32)&&random()<=.5)sound.play(voice.order[Math.floor(random()*voice.order.length)]===2?31:32);
   }
   if(launch)for(const c of contacts)if(c.attacker==="p2"&&c.kind==="hit"&&(c.energyBurst||["bs","sbs","cbs1","cbs"].includes(c.id)||c.id==="sh23"||c.id==="zh3"||c.id==="kj1"||["zh1","tz"].includes(c.id)&&c.detachedArrow)&&c.hitType===5){
    track.mark({source:679,...c.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});track.cue(6);sound.play(6);track.flash(.2);track.startShake(6,400);
   }
   if(worldRan&&launch)for(const e of battle?.p1?.zhao3Events??[]){
    if(e.type==="victim-voice"){if(!sound.isPlaying(23))sound.play(23);}
    else if(e.type==="heavy-floor"&&entry.uryuuHeavyFloor){track.mark({source:280,x:e.x,y:e.y,age:0});track.mark({source:246,x:e.x,y:e.y,age:0,blendMode:"lighten"});track.startShake(2*e.shakeY,500);track.cue(19);sound.play(19);}
    else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);track.cue(e.soundId);sound.play(e.soundId);}
   }
  },
  drawShadows(ctx){for(const s of [...stamps].reverse()){ctx.save();try{ctx.globalAlpha*=s.alpha;ctx.translate(s.x,s.y);ctx.scale(s.facing,1);ctx.drawImage(s.canvas,-256,-300);}finally{ctx.restore();}}},
  drawArrows(ctx,battle){
   for(const a of battle?.p2?.uryuuRain??[])entry.uryuuRainArrow.draw(ctx,a.frame,a.x,a.y,a.facing);
   for(const a of battle?.p2?.uryuuArrows??[]){
    if(a.render){ctx.save();try{ctx.translate(a.x,a.y);ctx.scale(a.facing,1);ctx.rotate(a.render[2]*Math.PI/180);ctx.scale(a.render[0],a.render[1]);(["zh1","tz"].includes(a.kind)?entry.uryuuGroundArrow:arrow).draw(ctx,a.frame,0,0,1);}finally{ctx.restore();}}
    else (a.kind==="k2"?entry.uryuuArrow2:arrow).draw(ctx,a.frame,a.x,a.y,a.facing);
   }
  },
  drawImpact:ctx=>track.draw(ctx),drawReaction:(ctx,a)=>launch?drawFirstFormLaunch(ctx,a,launch):false,shiftY:track.shiftY,shine(ctx){track.shine(ctx);if(gray){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=gray/100;ctx.fillStyle="#adadad";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},witness:()=>({...track.witness(),gray,shadows:stamps.map(({canvas,...s})=>({...s}))}),dispose:()=>sound.destroy(),
 });
}
