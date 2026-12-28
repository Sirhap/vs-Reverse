import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createUlquiorraNeutralBishaPlayback(entry,{getSfxGain}={}){
 const pack=entry?.ulquiorraNeutralBisha,upper=entry?.ulquiorraUpperBisha,air=entry?.ulquiorraAirBisha,superMove=entry?.ulquiorraSuperBisha;if(!pack)return null;
 const painter=createStockBishaCutInPainter(entry.ulquiorraCutIn,pack),upperPainter=upper?createStockBishaCutInPainter(entry.ulquiorraCutIn,upper):null;const airPainter=air?createStockBishaCutInPainter(entry.ulquiorraCutIn,air):null;const superPainter=superMove?createStockBishaCutInPainter(entry.ulquiorraCutIn,superMove):null;if(!painter||upper&&!upperPainter||air&&!airPainter||superMove&&!superPainter)return null;
 const guiren=entry.guiren;
 const audio=createLocalRoundAudio({...(entry.ulquiorraAirU?{96:entry.ulquiorraAirU.sound(96),103:entry.ulquiorraAirU.sound(103)}:{}),...(entry.ulquiorraAirJ?{79:entry.ulquiorraAirJ.sound(79)}:{}),...(guiren?{1108:guiren.wankai.sound(1108),993:guiren.opening.sound(993),123:guiren.j1.sound(123)}:{}),8:getOriginalKonAudioBuffers(entry.ulquiorraBishaAudio)[8],477:pack.sound(477),498:pack.sound(498),...(upper?{558:upper.sound(558)}:{}),...(air?{628:air.sound(628)}:{}),...(superMove?{4:entry.ulquiorraSuperFlash.audio,676:superMove.sound(676),758:superMove.sound(758)}:{})},[...(entry.ulquiorraAirU?[96,103]:[]),...(entry.ulquiorraAirJ?[79]:[]),...(guiren?[1108,993,123]:[]),8,477,498,...(upper?[558]:[]),...(air?[628]:[]),...(superMove?[4,676,758]:[])],{getSfxGain});
 let cut=null,last=null,flash=null,red=0,dark=0,current=painter,previous=null,shadowRows=[],counter=0,captures=0,retained=false,wankaiHidden=false,wankaiShake=0,wankaiLast=null,guirenJLast=null,airJLast=null,airULast=null;const starts=[],quality=stockQualityProfile(loadStockQuality());
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>cut!==null||wankaiHidden,drawBack:ctx=>{if(wankaiHidden){ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);}else if(cut)current.draw(ctx,cut);},shiftY:()=>wankaiShake,
 advance(animation,a,b,camera){
  if(cut)cut=advanceStockBishaCutIn(cut);if(flash&&animation&&++flash.age>=16)flash=null;const loss=stockShineLoss(quality,animation);red=Math.max(0,red-loss);dark=Math.max(0,dark-loss);
  if(animation&&retained){if((previous?.ulquiorraUpperBisha??previous?.ulquiorraAirBisha)?.shadow&&counter++>1){counter=0;shadowRows.push({air:!!previous.ulquiorraAirBisha,frame:previous.frame,x:previous.renderX??previous.x,y:previous.renderY??previous.y,facing:previous.facing,alpha:.8});captures++;}for(let i=0;i<shadowRows.length;i++){shadowRows[i].alpha-=.1;if(shadowRows[i].alpha<=0)shadowRows.splice(i,1);}if(!(previous?.ulquiorraUpperBisha??previous?.ulquiorraAirBisha)?.shadow&&!shadowRows.length)retained=false;}
  const s=a.ulquiorraSuperBisha??a.ulquiorraAirBisha??a.ulquiorraUpperBisha??a.ulquiorraNeutralBisha;if((a.ulquiorraUpperBisha??a.ulquiorraAirBisha)?.shadow&&!(previous?.ulquiorraUpperBisha??previous?.ulquiorraAirBisha)?.shadow){if(!retained)counter=0;retained=true;}previous=a;
  const airU=a.ulquiorraAirU;if(airU?.soundFrame&&airULast!==airU.frame){starts.push(airU.soundFrame);audio.play(airU.soundFrame);}airULast=airU?.frame??null;
  const airJ=a.ulquiorraAirJ;if(airJ?.soundFrame===79&&airJLast!==airJ.frame){starts.push(79);audio.play(79);}airJLast=airJ?.frame??null;
  const w=a.ulquiorraWanKai,j=a.guirenJ;wankaiHidden=w?.casterOnly===true;
  if(w){if(animation&&w.shake)wankaiShake=wankaiShake===3?-3:3;else if(!w.shake)wankaiShake=0;
   if(wankaiLast!==w.frame){wankaiLast=w.frame;for(const cue of w.cues){if(cue==="transform-flash"){flash={age:0,x:a.x,y:a.y-50};starts.push(4);audio.play(4);}else if(typeof cue==="number"){starts.push(cue);audio.play(cue);}}}
  }else{wankaiLast=null;wankaiShake=0;if(j?.soundFrame===123&&guirenJLast!==j.frame){starts.push(123);audio.play(123);}guirenJLast=j?.frame??null;}
  if(!s){cut=null;last=null;return;}if(s.frame===last)return;last=s.frame;
  if(s.frame===677){current=superPainter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);flash={age:0,x:a.x,y:a.y-50};starts.push(4);audio.play(4);}if(s.frame===476||s.frame===536||s.frame===606){current=s.frame===606?airPainter:s.frame===536?upperPainter:painter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);starts.push(8);audio.play(8);}if(s.frame===499||s.frame===555||s.frame===624||s.frame===754)cut=null;for(const cue of s.cues){starts.push(cue);audio.play(cue);}if(s.shine===0xff0000)red=20;if(s.shine===0)dark=16;
 },
 drawShadows(ctx){for(const a of [...shadowRows].reverse()){ctx.save();try{ctx.globalAlpha*=a.alpha;(a.air?air:upper).draw(ctx,a.frame,a.x,a.y,a.facing);}finally{ctx.restore();}}},
 drawSuperFlash(ctx){if(flash){const r=entry.ulquiorraSuperFlash.sample(flash.age),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}},
 drawFlash(ctx){for(const [alpha,color,blend] of [[red,"#f00","lighter"],[dark,"#000","darken"]])if(alpha){ctx.save();try{ctx.globalCompositeOperation=blend;ctx.globalAlpha=alpha/100;ctx.fillStyle=color;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
 read:()=>({face:cut?.frame??null,wankaiHidden,wankaiShake,starts:[...starts],red,dark,flash:flash?.age??null,shadowCaptures:captures,shadowFrames:shadowRows.map(r=>r.frame)})});
}
