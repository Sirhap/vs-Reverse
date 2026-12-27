// One shared native cue can appear twice on the same Flash frame. Preserve
// the original distinct buffers/envelopes, including dry/processed #118.
import {isSasukeSuperClock,isSasukeSuperFire} from "./stock-sasuke-super-branch.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createSasukeSuperMedia(e,heavy,getSfxGain){
 if(!e?.superEntry||!e.superSuccess||!e.superHuo||!e.superFireImpact||!e.superFloor||!e.superFloorAudio||!heavy)return null;
 const painter=createStockBishaCutInPainter(e.bishaCutIn,e.bishaFace1),all=[...new Set([667,690,700,708,718,725,738,739].flatMap(f=>(f<684?e.superEntry:e.superSuccess).soundsAt(f)))],ids=all.map((_,i)=>"super"+i);
 const sound=createLocalRoundAudio({...Object.fromEntries(all.map((v,i)=>[ids[i],v])),fire:e.superFireImpact.voice,floor:e.superFloorAudio},[...ids,"fire","floor"],{getSfxGain});
 const fx=createStockHitEffectTrack(m=>m.source===841?e.curseFx.sample(841,m.age):m.source===825?e.superFireImpact.read(825,Math.max(0,m.age-1)):readOriginalRukiaAirUFloorEffectFrame(e.superFloor,m.source===280?"heavy-floor":"floor-smoke",m.age)),quality=stockQualityProfile(loadStockQuality());
 let face=null,fire=null,attached=null,shine=0,color=0,last=null;
 const flash=c=>{shine=20;color=c;};
 return Object.freeze({unlock:()=>sound.unlock(),advance(anim){if(face)face=advanceStockBishaCutIn(face);fx.advance(anim);shine=Math.max(0,shine-stockShineLoss(quality,anim));},
  consume(b,receipt,anim){
   const a=b.p2,s=a.sasukeSuper,v=b.p1;fire=isSasukeSuperFire(e,a.sasukeSuperFire)?a.sasukeSuperFire:null;
   if(isSasukeSuperClock(e,s)&&s!==last){
    if(!last)flash(648163);if(s.shine!==null)flash(s.shine);
    if(s.casterOnly&&!face){face=startStockBishaCutIn(a.x,v.x,b.camera.zoom);fx.mark({source:841,x:a.x,y:a.y-50,age:0,add:true});}
    if(!s.casterOnly)face=null;
    for(const buf of s.cues)sound.play(ids[all.indexOf(buf)]);
   }last=s??null;
   if(attached){
    if(!attached.finished&&[0,23,24].includes(v.actionState)){attached.finished=true;attached.next=13;}
    if(!attached.finished){attached.x=v.x;attached.y=v.y;}
    if(anim){if(!attached.finished&&attached.next===12)attached.next=1;if(attached.next>=23)attached=null;else{attached.display=attached.next;attached.next++;}}
   }
   for(const c of receipt.contacts)if(c.id==="cbs"&&c.detachedSymbol===401&&c.kind==="hit"){
    fx.mark({source:825,...c.hitCenter,age:0,rotation:0,add:true});fx.startShake(6,400);sound.play("fire");heavy.playFlyVoice();flash(0xffff67);attached={display:0,next:0,finished:false,x:v.x,y:v.y};
   }
   if(receipt.worldRan)for(const f of v.zhao3Events??[])if(f.type==="heavy-floor"){
    fx.mark({source:280,x:f.x,y:f.y,age:0});fx.mark({source:246,x:f.x,y:f.y,age:0,blendMode:"lighten"});fx.startShake(f.shakeY,500);sound.play("floor");
   }
  },black:a=>a.slot==="p1"&&!!attached&&!attached.finished,hidden:()=>!!face,back:ctx=>face?painter.draw(ctx,face):false,shiftY:fx.shiftY,
  draw(ctx){if(fire&&fire.frame<=30)e.superHuo.draw(ctx,fire.frame,fire.x,fire.y,fire.facing);fx.draw(ctx);
   if(attached){const r=e.superFireImpact.read(73,attached.display),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.width,c.height,attached.x+c.x,attached.y+c.y,c.width,c.height);}finally{ctx.restore();}}}},
  shine(ctx){if(!shine)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},
  read:()=>({fire:fire?.frame??null,attached:attached?.display??null,face:!!face}),dispose:()=>sound.destroy()});
}
