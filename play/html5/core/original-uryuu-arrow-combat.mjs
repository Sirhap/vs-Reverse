// The signed detached arrow and the existing source Type4 #690 art. The
// original snd_hit2 #3 is already authenticated by Naruto's shared hit pack.
import {loadOriginalUryuuArrow,isOriginalUryuuArrow} from "./original-stock-uryuu.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
const owned=new WeakSet();
export const isOriginalUryuuArrowCombat=p=>owned.has(p);
export async function loadOriginalUryuuArrowCombat({signal}={}){
 if(signal?.aborted)return null;
 const [arrow,magic]=await Promise.all([loadOriginalUryuuArrow({signal}),loadOriginalStockLightMagicHit()]);
 if(!isOriginalUryuuArrow(arrow)||!magic||signal?.aborted){arrow?.dispose();magic?.dispose();return null;}
 const pack=Object.freeze({arrow,magic,dispose(){if(owned.delete(pack)){arrow.dispose();magic.dispose();}}});
 owned.add(pack);return pack;
}
