import {loadStockSaiMedia,isStockSaiMedia} from "./original-stock-sai-assist.mjs";
import {loadSaiSpeedMedia,isSaiSpeedMedia} from "./original-stock-sai-speed.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
const valid=new WeakSet();
export const isTrainingSaiResources=p=>valid.has(p)&&isStockSaiMedia(p.media)&&isSaiSpeedMedia(p.speed);
export const loadTrainingSaiResources=job=>job?.seat===1?loadSaiResources(job):null;
export const loadArcadeEnemySaiResources=job=>job?.seat===2?loadSaiResources(job):null;
async function loadSaiResources({id,seat,signal}){
 if(id!=="sai"||signal?.aborted)return null;
 const [media,speed,hit]=await Promise.all([loadStockSaiMedia({signal}),loadSaiSpeedMedia({signal}),loadOriginalStockLightMagicHit()]);
 try {
  if(!isStockSaiMedia(media)||!isSaiSpeedMedia(speed)||!hit)throw Error("Sai resources");
  const voice=await new OfflineAudioContext(1,1,11025).decodeAudioData(media.audio[30].slice(0));signal?.throwIfAborted();
  if(voice.numberOfChannels!==1||voice.length!==16632||voice.sampleRate!==11025)throw Error("Sai F33 sound");
  const pack=Object.freeze({seat,media,speed,hit,voice,dispose(){if(valid.delete(pack))for(const part of [media,speed,hit])part.dispose();}});
  valid.add(pack);return pack;
 }catch{for(const p of [media,speed,hit])p?.dispose();return null;}
}
