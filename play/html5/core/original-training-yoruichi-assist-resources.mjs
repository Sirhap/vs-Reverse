import {loadOriginalYoruichiAssist,isOriginalYoruichiAssist} from "./original-stock-yoruichi-assist.mjs";
import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadSaiSpeedMedia,isSaiSpeedMedia} from "./original-stock-sai-speed.mjs";
const own=new WeakSet();
export const isTrainingYoruichiAssistResources=p=>own.has(p)&&isOriginalYoruichiAssist(p.actor)&&isOriginalBleachAssistPortal(p.portal)&&isSaiSpeedMedia(p.speed);
export async function loadTrainingYoruichiAssistResources({id,seat,signal}={}){
 if(id!=="yoruichi"||seat!==1||signal?.aborted)return null;
 const [actor,portal,speed]=await Promise.all([loadOriginalYoruichiAssist({signal}),loadOriginalBleachAssistPortal({signal}),loadSaiSpeedMedia({signal})]);
 const close=()=>{for(const p of [actor,portal,speed])p?.dispose?.();};
 if(signal?.aborted||!isOriginalYoruichiAssist(actor)||!isOriginalBleachAssistPortal(portal)||!isSaiSpeedMedia(speed)){close();return null;}
 const p=Object.freeze({actor,portal,speed,face:actor.face,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
