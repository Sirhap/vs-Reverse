import {loadOriginalStockRukiaAirJ} from "./original-stock-rukia-air-j.mjs";
import {loadOriginalStockRukiaAirJAudio} from "./original-stock-rukia-air-j-audio.mjs";
import {loadOriginalStockRukiaAirJShadow} from "./original-stock-rukia-air-j-shadow.mjs";
const owned=new WeakSet();
export const isOriginalRukiaTrainingAirJ=p=>owned.has(p);
export async function loadOriginalRukiaTrainingAirJ({signal}={}){
 if(signal?.aborted)return null;
 const [art,audio]=await Promise.all([loadOriginalStockRukiaAirJ(),loadOriginalStockRukiaAirJAudio()]);
 const shadow=art?await loadOriginalStockRukiaAirJShadow(art):null;
 if(signal?.aborted||!art||!audio||!shadow){art?.dispose();shadow?.dispose();return null;}
 const pack=Object.freeze({art,audio:audio.audio,shadow,dispose(){art.dispose();shadow.dispose();owned.delete(pack);}});
 owned.add(pack);return pack;
}
