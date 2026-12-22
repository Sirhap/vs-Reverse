// Shared, signed ordinary floor pair. No KO animation or Naruto voice belongs to this sequence.
import {loadOriginalGroundKoLowFloorArt} from "./original-ground-ko-fx.mjs";
import {loadOriginalStockGroundUNormalFloor,readOriginalStockGroundUNormalFloorFrame} from "./original-stock-ground-u-normal-floor.mjs";
import {loadOriginalStockNormalFloorAudio} from "./original-stock-normal-floor-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";

const packs=new WeakSet();
export const isOriginalZhao3Floor=pack=>packs.has(pack);
export async function loadNarutoZhao3FloorMedia({signal}={}){
  const [normal,low,sounds]=await Promise.all([loadOriginalStockGroundUNormalFloor({signal}),
    loadOriginalGroundKoLowFloorArt({signal}),loadOriginalStockNormalFloorAudio({signal})]);
  const close=()=>{normal?.dispose();low?.image.close();};
  if(!normal||!low||!sounds||signal?.aborted){close();return null;}
  const pack=Object.freeze({audio:sounds.audio,sample({source,age}){
    if(source===543)return readOriginalStockGroundUNormalFloorFrame(normal,age);
    const i=low.layout.frameCells[Math.max(0,age-1)];
    return source===261&&i!==undefined?{cell:low.layout.cells[i],image:low.image}:null;
  },dispose(){if(packs.delete(pack))close();}});
  packs.add(pack);return pack;
}
export function createNarutoZhao3FloorFx(pack,{playSound}={}){
  if(!packs.has(pack)||typeof playSound!=="function")return null;
  const track=createStockHitEffectTrack(pack.sample,{spliceOnExpiry:true}),seen=new WeakSet();
  return Object.freeze({advance:track.advance,draw:track.draw,shiftY:track.shiftY,read:track.witness,begin(e){
    if(!e||seen.has(e)||!Number.isFinite(e.x)||!Number.isFinite(e.y)||!Number.isFinite(e.shakeY)||
       !(e.type==="normal-floor"&&e.symbol===543&&e.soundId===16||e.type==="low-floor"&&e.symbol===261&&e.soundId===22))return false;
    seen.add(e);
    track.mark({source:e.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});
    track.cue(e.soundId);playSound(e.soundId);track.startShake(2*e.shakeY,500);return true;
  }});
}
