import {loadOriginalGrimmjowAssist,isOriginalGrimmjowAssist} from "./original-stock-grimmjow-assist.mjs";
import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalFirstJFx,isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
const own=new WeakSet();
export const isTrainingGrimmjowAssistResources=p=>own.has(p)&&isOriginalGrimmjowAssist(p.actor)&&isOriginalBleachAssistPortal(p.portal)&&
 isVerifiedOriginalFirstJFx(p.light1)&&isVerifiedOriginalNarutoJ1Fx(p.light2)&&isOriginalTentenType6(p.heavy);
export async function loadTrainingGrimmjowAssistResources({id,seat,signal}={}){
 if(id!=="grimmjow"||seat!==1||signal?.aborted)return null;
 const [actor,portal,light1,light2,heavy]=await Promise.all([loadOriginalGrimmjowAssist({signal}),loadOriginalBleachAssistPortal({signal}),
  loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b",signal}),
  loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal}),
  loadOriginalTentenType6({signal})]);
 const close=()=>{for(const p of [actor,portal,light1,light2,heavy])p?.dispose?.();};
 if(signal?.aborted||!isOriginalGrimmjowAssist(actor)||!isOriginalBleachAssistPortal(portal)||!isVerifiedOriginalFirstJFx(light1)||
  !isVerifiedOriginalNarutoJ1Fx(light2)||!isOriginalTentenType6(heavy)){close();return null;}
 const p=Object.freeze({actor,portal,light1,light2,heavy,face:actor.face,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
