import {isOriginalSasukeXzDownJStart,isOriginalSasukeXzUpJ} from "./original-stock-sasuke-xz.mjs";
import {isSasukeXzUpJ} from "./stock-sasuke-xz-up-j.mjs";
import {isSasukeXzDownJStart} from "./stock-sasuke-xz-down-j-start.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Original F359 ShadowEffectView RGB offsets, F360 independent grounded #386, F389 white flash.
export function createSasukeXzDownJStartMedia(entry,{getSfxGain}={}){
 const p=entry?.xzDownJStart;if(!(isOriginalSasukeXzDownJStart(p)||isOriginalSasukeXzUpJ(entry?.xzUpJ))||!entry.dash?.dust||!entry.dash.audio)return null;
 const track=createStockHitEffectTrack(e=>entry.dash.dust(e.age)),sound=createLocalRoundAudio({18:entry.dash.audio},[18],{getSfxGain});
 let active=false,counter=0,stamps=[],last=null;
 return Object.freeze({unlock:sound.unlock,
  step(animation,receipt,battle,prior){
   track.advance(animation);
   if(animation){
    const a=prior?.p2;
    if(active&&counter++>1){counter=0;if(a?.active==="xz-down-j-start"&&a.xzDownJStart?.shadow)stamps.push({frame:a.frame,x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8});}
    for(let i=0;i<stamps.length;i++){stamps[i].alpha-=.1;if(stamps[i].alpha<=0)stamps.splice(i,1);}
   }
   const a=battle.p2,q=a.active==="xz-down-j-start"?a.xzDownJStart:a.active==="xz-up-j"?a.xzUpJ:null;
   if(!receipt.worldRan)return;
   if(!q||!(isSasukeXzDownJStart(q)||isSasukeXzUpJ(entry.xzUpJ,q))){active=false;return;}
   if(last===q)return;last=q;
   if(!active&&q.shadow&&stamps.length===0)counter=0;
   active=q.shadow===true;
   if(q.dash){track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});sound.play(18);track.cue(18);}
   if(q.shine)track.flash(.2);
  },
  drawShadows(ctx){for(const q of [...stamps].reverse()){ctx.save();try{ctx.globalAlpha*=q.alpha;p.draw(ctx,q.frame,q.x,q.y,q.facing,0,true);}finally{ctx.restore();}}},
  draw:track.draw,shine:track.shine,witness:()=>({...track.witness(),active,shadow:stamps.map(v=>({...v})),rgb:[110,-50,255]}),
  dispose(){sound.destroy();stamps=[];active=false;last=null;}
 });
}
