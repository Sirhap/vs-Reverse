import {loadOriginalStockRukiaAirU} from "./original-stock-rukia-air-u.mjs";
import {loadOriginalStockRukiaAirUAudio} from "./original-stock-rukia-air-u-audio.mjs";
const owned=new WeakSet();
export const isOriginalRukiaTrainingAirU=p=>owned.has(p);
export async function loadOriginalRukiaTrainingAirU({signal}={}){
 if(signal?.aborted)return null;
 const [art,audio]=await Promise.all([loadOriginalStockRukiaAirU(),loadOriginalStockRukiaAirUAudio()]);
 if(signal?.aborted||!art||!audio){art?.dispose();return null;}
 const pack=Object.freeze({art,audio:audio.audio,dispose(){art.dispose();owned.delete(pack);}});owned.add(pack);return pack;
}
