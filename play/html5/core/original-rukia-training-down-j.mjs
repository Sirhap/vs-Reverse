// Own the first form's Down+J source frames and the separate ground dash
// callback. Type-5 hit and Naruto voice are shared with the signed fighter job.
import {loadOriginalStockRukiaDownJ,isVerifiedOriginalStockRukiaDownJ} from "./original-stock-rukia-down-j.mjs";
import {loadOriginalGroundDashClip} from "./stock-ground-dash-fx.mjs";
const owned=new WeakSet();
export const isOriginalRukiaTrainingDownJ=pack=>owned.has(pack);
export async function loadOriginalRukiaTrainingDownJ({signal}={}){
  if(signal?.aborted)return null;
  const [actor,dash]=await Promise.all([loadOriginalStockRukiaDownJ({signal}),loadOriginalGroundDashClip({signal})]);
  const close=()=>{actor?.dispose();dash?.dispose();};
  if(signal?.aborted||!isVerifiedOriginalStockRukiaDownJ(actor)||!dash){close();return null;}
  const pack=Object.freeze({actor,dash,dispose(){if(owned.delete(pack))close();}});
  owned.add(pack);return pack;
}
