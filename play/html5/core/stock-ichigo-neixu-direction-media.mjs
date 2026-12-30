import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {isStockIchigoNeixuDashReceipt} from "./stock-ichigo-neixu-dash.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {isOriginalIchigoNeixuDirectionJ,isOriginalIchigoNeixuDownU,isOriginalIchigoNeixuGroundProjectiles} from "./original-stock-ichigo-neixu.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createNeixuDirectionMedia(entry,{getSfxGain,magicAudio}={}){
 const e=entry?.id==="ichigo_zero"?entry.zeroNeixu:entry,p=e?.neixuDirectionJ,m=e?.neixuLaunch,fire=e?.neixuFire;
 if(!isOriginalIchigoNeixuDirectionJ(p)||!isOriginalLaunchImpactMedia(m)||!isOriginalStockFireImpact(fire))return null;
 const down=e.neixuDownU,magic=e.neixuMagic;if(!isOriginalIchigoNeixuDownU(down)||!magic||!magicAudio)return null;
 const ground=e.neixuGroundProjectiles,dust=e.neixuDashDust;if(!isOriginalIchigoNeixuGroundProjectiles(ground)||!dust)return null;
 const air=e.neixuAir,th=e.neixuThrows,catchFx=e.neixuCatchFx;
 const bs=e.neixuBisha,ss=e.neixuSuperBisha,cutters=bs?{neutral:createStockBishaCutInPainter(e.neixuCutIn,bs,"neutral"),upper:createStockBishaCutInPainter(e.neixuCutIn,bs,"upper"),super:ss?createStockBishaCutInPainter(e.neixuCutIn,ss,"super"):null}:null,bAudio=bs?getOriginalKonAudioBuffers(e.neixuBishaAudio)?.[8]:null;
 if(bs&&(!cutters.neutral||!cutters.upper||!bAudio||ss&&!cutters.super))return null;
 let cut=null,cutPainter=null,bsPrior=null,bShots=[],wkPrior=null,nextPrior=null,wankaiHidden=false,flash=null,shake=0;const wk=e.neixuWanKai;
 const frames=[255,257,264,343,349,374],audio=createLocalRoundAudio({...(e.neixuGuardFx?{1002:e.neixuGuardFx.audio}:{}),...(wk?{4004:e.neixuWanKaiFlash.audio,1119:e.neixuNextCombat.sound(),...Object.fromEntries([1263,1305,1309,991,993].map(n=>[n,wk.sound(n)]))}:{}),...(ss?Object.fromEntries([840,873,874,943,985,1985].map(n=>[n,ss.sound(n)])):{}),...(bs?{8:bAudio,713:bs.sound(713),716:bs.sound(716),796:bs.sound(796),799:bs.sound(799)}:{}),...(th?{629:th.sound(629),658:th.sound(658),25:catchFx.audio}:{}),...(air?{119:air.sound(119),90:air.sound(90),1090:air.sound(1090)}:{}),...Object.fromEntries(frames.map(f=>[f,p.sound(f)])),557:down.sound(557),558:down.sound(558),4:magicAudio,6:m.impact.audio,447:ground.sound(447),466:ground.sound(466),1466:ground.sound(1466),594:ground.sound(594),597:ground.sound(597),18:dust.audio[18],15:fire.voice,2:m.fly.audio[2],16:m.floor.audio[16],22:m.floor.audio[22]},[...(e.neixuGuardFx?[1002]:[]),...(wk?[4004,1119,1263,1305,1309,991,993]:[]),...(ss?[840,873,874,943,985,1985]:[]),...(bs?[8,713,716,796,799]:[]),...(th?[629,658,25]:[]),...(air?[119,90,1090]:[]),...frames,557,558,4,6,447,466,1466,594,597,18,15,2,16,22],{getSfxGain}),quality=stockQualityProfile(loadStockQuality());
 const guardFx=e.neixuGuardFx;
 const track=createStockHitEffectTrack(e=>e.source===603?guardFx?.read(e.age):e.source===397?catchFx.read(e.age):e.source===386?dust.read(e.age):e.source===690?(magic.frames[e.age-1]?{image:magic.image,cell:magic.frames[e.age-1]}:null):e.source===679?m.impact.read(e.age):e.source===825?e.age<22?fire.read(825,Math.max(0,e.age-1)):null:m.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 const dashShadow=createStockGroundDashShadow({candidatePack:e.dash,acceptReceipt:isStockIchigoNeixuDashReceipt}),dashSeen=new WeakSet();let previousDash=null,dashLaunches=0;
 let attached=null,shine=0,color=0,prior=null,shots=[],shadowTick=0;const shadows=[];
 const play=id=>{track.cue(id);audio.play(id);};
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,shiftY:()=>track.shiftY()+shake,hidden:()=>!!cut||wankaiHidden,drawBack(ctx){if(wankaiHidden){ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);}else if(cut)cutPainter.draw(ctx,cut);},
  step(animation,receipt,battle){
   dashShadow.advance(animation,previousDash);previousDash=battle.p2.actorSymbol===729?{...battle.p2,id:"ichigo_neixu"}:null;const dr=battle.p2.neixuDashReceipt;
   if(receipt.worldRan&&isStockIchigoNeixuDashReceipt(dr)&&!dashSeen.has(dr)){dashSeen.add(dr);dashShadow.consume(dr);for(const ev of dr.events)if(ev.type==="dash-launch"){dashLaunches++;track.mark({source:386,x:ev.x,y:ev.y,age:0,facing:ev.facing});play(18);}}
   track.advance(animation);shine=Math.max(0,shine-stockShineLoss(quality,animation));
   const w=battle.p2.neixuWanKai;wankaiHidden=!!w?.casterOnly;
   if(flash&&animation&&++flash.age>=16)flash=null;
   if(w&&w!==wkPrior){if(w.shine){shine=20;color=w.shine;}for(const cue of w.cues){if(cue===4){flash={x:w.x,y:w.y-50,age:0};play(4004);}else play(cue);}}
   if(w?.shake&&animation)shake=shake===w.shake?-w.shake:w.shake;else if(!w?.shake)shake=0;wkPrior=w;
   const nj=battle.p2.neixuNextJ;if(receipt.worldRan&&nj!==nextPrior&&nj?.cue===119)play(1119);nextPrior=nj;
   const live=battle.p2,bsClock=live.active==="neixu-bisha"?live.neixuBisha:null;bShots=live.neixuBishaChildren??[];
   if(cut)cut=advanceStockBishaCutIn(cut);
   if(bsClock&&bsClock!==bsPrior){if(bsClock.casterOnly&&!cut){cutPainter=cutters[bsClock.kind==="super"&&bsClock.frame>=943?"upper":bsClock.kind];cut=startStockBishaCutIn(live.x,battle.p1.x,battle.camera.zoom);play(8);}if(!bsClock.casterOnly)cut=null;for(const cue of bsClock.cues)play(cue);if(bsClock.shine){shine=20;color=bsClock.shine;}}else if(!bsClock)cut=null;bsPrior=bsClock;
   const a=battle.p2,v=battle.p1,q=(a.active==="neixu-throw"?a.neixuThrow:null)??(a.active==="neixu-air"?a.neixuAir:null)??a.neixuDirectionJ??a.neixuDownU??a.neixuGroundProjectile;shots=a.neixuShots??[];
   if(animation){if(prior?.shadow&&++shadowTick>=3){shadowTick=0;shadows.push({air:prior.phase==="dive",frame:prior.frame,x:prior.x,y:prior.y,facing:prior.facing,alpha:.8});}for(let i=0;i<shadows.length;i++)if((shadows[i].alpha-=.1)<=0)shadows.splice(i,1);}
   if(!prior?.shadow&&q?.shadow)shadowTick=0;if(receipt.worldRan&&q&&q!==prior){if(q.cueFrame)play(q.cueFrame);if(q.cue)play(q.cue);for(const cue of q.cues??[])play(cue);if(q.dashCue){track.mark({source:386,x:a.renderX??a.x,y:a.renderY??a.y,age:0,facing:a.facing});play(18);}if(q.shine){shine=20;color=q.shine;}}prior=q;
   if(attached){if(!attached.finished&&[0,23,24].includes(v.actionState)){attached.finished=true;attached.next=13;}
    if(!attached.finished){attached.x=v.x;attached.y=v.y;}if(animation){if(!attached.finished&&attached.next===12)attached.next=1;if(attached.next>=23)attached=null;else{attached.display=attached.next;attached.next++;}}}
   if(receipt.worldRan&&(v.neixuFireHit||v.neixuProjectileHit))for(const e of v.zhao3Events??[]){if(e.type==="victim-voice"){if(!audio.isPlaying(2))play(2);continue;}if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);play(e.soundId);}}
   for(const h of receipt.contacts)if(h.target==="p2"&&h.effectType===1&&(h.kind==="block"||h.kind==="break")){
    track.mark({source:603,...h.hitCenter,age:0,facing:h.hurtVelocity.x>=0?1:-1,add:true});play(1002);
    if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,facing:a.facing,add:true});play(6);track.startShake(6,400);}
   }else if(a.active==="neixu-throw"&&h.attacker==="p2"&&h.hitType===11&&["sh1","sh2"].includes(h.id)){track.mark({source:397,...h.hitCenter,age:0});play(25);}
   else if(h.attacker==="p2"&&h.kind==="hit"&&((h.id==="zh2"||["tk","cbs1","cbs2"].includes(h.id)&&h.detachedSymbol===340)&&h.hitType===4||(h.id==="zh21"||a.active==="neixu-throw"&&h.id==="sh22")&&h.hitType===5||([340,496,518].includes(h.detachedSymbol)||h.id==="cbs"&&a.actorSymbol===729)&&h.hitType===5)){
    const light=h.hitType===4;track.mark({source:light?690:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play(light?4:6);if(!light){track.flash(.2);track.startShake(6,400);}
   }else if(h.attacker==="p2"&&h.id==="kj21"&&h.hitType===7&&h.kind==="hit"){
    track.mark({source:825,...h.hitCenter,age:0,rotation:0,add:true});track.startShake(6,400);play(15);attached={display:0,next:0,finished:false,x:v.x,y:v.y};shine=20;color=0xffffff;
   }
  },
  drawReaction(ctx,a){if(!(a.neixuFireHit||a.neixuProjectileHit)||a.slot!=="p1")return false;ctx.save();try{if(attached&&!attached.finished)ctx.filter="brightness(0)";return drawFirstFormLaunch(ctx,a,m);}finally{ctx.restore();}},
  drawShadows(ctx){for(const cel of dashShadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=cel.alpha;e.dash.draw(ctx,cel,true);}finally{ctx.restore();}}for(const s of [...shadows].reverse()){ctx.save();try{ctx.globalAlpha=s.alpha;(s.air?air:ground).draw(ctx,s.frame,s.x,s.y,s.facing,0,true);}finally{ctx.restore();}}},
  draw(ctx){if(flash){const r=e.neixuWanKaiFlash.sample(flash.age),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}for(const q of bShots)bs.drawAttacker(ctx,q.symbol,q.frame,q.x,q.y,q.facing);for(const s of shots)ground.drawBullet(ctx,s);track.draw(ctx);if(attached){const r=fire.read(73,attached.display),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.translate(attached.x,attached.y);ctx.drawImage(r.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);}finally{ctx.restore();}}}},
  shine(ctx){if(shine>0){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
  read:()=>({...track.witness(),dashLaunches,dashShadows:dashShadow.read().paintOrder.map(c=>({frame:c.frame,alpha:c.alpha,rgb:c.rgbOffset})),bishaFace:cut?.frame??null,bishaChildren:bShots.map(x=>({symbol:x.symbol,frame:x.frame,x:x.x,y:x.y})),attached:attached?.display??null,shine,color,shots:shots.map(s=>({id:s.id,kind:s.kind,frame:s.frame,phase:s.phase,x:s.x,y:s.y,vx:s.vx,vy:s.vy})),shadows:shadows.map(s=>s.frame)})});
}
