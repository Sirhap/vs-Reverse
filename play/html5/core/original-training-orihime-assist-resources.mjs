import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalOrihimeAssist,isOriginalOrihimeAssist} from "./original-stock-orihime-assist.mjs";
const own=new WeakSet();
export const isTrainingOrihimeAssistResources=p=>own.has(p)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalOrihimeAssist(p.actor);
export async function loadTrainingOrihimeAssistResources({id,seat,signal}={}){
 if(id!=="orihime"||seat!==1||signal?.aborted)return null;
 const [actor,portal]=await Promise.all([loadOriginalOrihimeAssist({signal}),loadOriginalBleachAssistPortal({signal})]);
 if(signal?.aborted||!isOriginalBleachAssistPortal(portal)||!isOriginalOrihimeAssist(actor)){actor?.dispose();portal?.dispose();return null;}
 const p=Object.freeze({actor,portal,face:actor.face,dispose(){if(own.delete(p)){actor.dispose();portal.dispose();}}});own.add(p);return p;
}
