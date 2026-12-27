// #642 defending against #541: the three actual defense families authored for
// Chad's nine ordinary ground actions (#571 Type2, #554 Type3, #663 Type5).
import {loadOriginalStockIchigoGuard,isVerifiedOriginalStockIchigoGuard} from "./original-stock-ichigo-guard.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalFistHeavyGuard,isVerifiedOriginalFistHeavyGuard} from "./original-zhao3-contact-fx.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
import {loadOriginalStockLightMagicGuard,isOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
const live=new WeakSet();export const isOriginalChadGuard=p=>live.has(p);
export async function loadOriginalChadGuard({signal}={}){
 const [actor,light,fist,magic,magicLight]=await Promise.all([loadOriginalStockIchigoGuard({signal}),loadOriginalNarutoGuardPack({signal,expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b"}),loadOriginalFistHeavyGuard({signal}),loadOriginalHeavyGuard(signal),loadOriginalStockLightMagicGuard({signal})]);
 const close=()=>{for(const p of [actor,light,fist,magic,magicLight])p?.dispose?.();};
 if(signal?.aborted||!isVerifiedOriginalStockIchigoGuard(actor)||!isVerifiedOriginalNarutoGuardPack(light)||!isVerifiedOriginalFistHeavyGuard(fist)||!magic?.audio?.[26]||!magic.readGuard(0)||!isOriginalStockLightMagicGuard(magicLight)){close();return null;}
 const p=Object.freeze({actor,audio:{14:light.audio.contact,26:magic.audio[26]},frame(type,age){
  if(!live.has(p))return null;
  if(type===2){const cell=light.layout.contact[Math.max(age,1)-1];return cell?{image:light.images.contact,cell}:null;}
  if(type===3)return fist.sample(age);if(type===4)return magicLight.read(age);return type===5?magic.readGuard(age):null;
 },dispose(){if(live.delete(p))close();}});live.add(p);return p;
}
