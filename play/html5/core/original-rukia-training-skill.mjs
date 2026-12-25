// A fighter job owns its original ground U, living target reaction and contact
// media. No assist, alternate fighter action, KO or air skill is required.
import {loadOriginalStockRukiaGroundU,isVerifiedOriginalStockRukiaGroundU} from "./original-stock-rukia-ground-u.mjs";
import {loadOriginalStockRukiaGroundUAudio} from "./original-stock-rukia-ground-u-audio.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";

const owned=new WeakSet();
export const isOriginalRukiaTrainingSkill=pack=>owned.has(pack);
export async function loadOriginalRukiaTrainingSkill({signal,guardNeeded=true}={}){
  if(signal?.aborted)return null;
  const [art,cues,hurt,extra,impact,sound,floor]=await Promise.all([
    loadOriginalStockRukiaGroundU(),loadOriginalStockRukiaGroundUAudio(),loadOriginalStockNarutoAirUHurt({signal}),
    loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),
    loadOriginalIchigoGroundUFloorMedia({signal,guard:guardNeeded}),
  ]);
  const close=()=>{for(const asset of [art,hurt,extra,impact,sound,floor])asset?.dispose?.();};
  const hitCue=getOriginalGarraHitAudioBuffer(sound);
  if(signal?.aborted||!isVerifiedOriginalStockRukiaGroundU(art)||!cues||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||
     !isVerifiedOriginalStockNarutoGroundUExtra(extra)||!impact||!hitCue||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||guardNeeded&&!floor?.readGuard){
    close();return null;
  }
  const pack=Object.freeze({art,audio:Object.freeze({...floor.audio,6:hitCue,...cues.audio}),readImpact:impact.read,readFloor:floor.readFloor,readGuard:floor.readGuard,
    victimCell(frame,child=0){
      const p=frame===1046||frame===1061?extra:hurt,cell=p.find(frame,child);
      return cell?{image:p.image,cell}:null;
    },
    dispose(){if(owned.delete(pack))close();},
  });
  owned.add(pack);return pack;
}
