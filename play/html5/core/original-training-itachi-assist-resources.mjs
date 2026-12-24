import {loadOriginalItachiAssist,isOriginalItachiAssist} from "./original-stock-itachi-assist.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
const verified=new WeakSet();
export const isTrainingItachiAssistResources=pack=>verified.has(pack);
export async function loadTrainingItachiAssistResources({id,seat,signal}={}){
 if(id!=="itachi"||seat!==1||signal?.aborted)return null;
 const [actor,magic]=await Promise.all([loadOriginalItachiAssist({signal}),loadOriginalStockLightMagicHit()]);
 if(!isOriginalItachiAssist(actor)||!magic||signal?.aborted){actor?.dispose();magic?.dispose();return null;}
 const pack=Object.freeze({actor,magic,dispose(){if(verified.delete(pack)){actor.dispose();magic.dispose();}}});
 verified.add(pack);return pack;
}
