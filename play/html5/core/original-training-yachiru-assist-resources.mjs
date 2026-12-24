import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalYachiruAssist,isOriginalYachiruAssist} from "./original-stock-yachiru-assist.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
const own=new WeakSet();
export const isTrainingYachiruAssistResources=p=>own.has(p)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalYachiruAssist(p.actor)&&isVerifiedOriginalStockHeavyHit(p.heavy);
export async function loadTrainingYachiruAssistResources({id,seat,signal}={}){
 if(id!=="yachiru"||seat!==1||signal?.aborted)return null;
 const [actor,heavy,portal]=await Promise.all([loadOriginalYachiruAssist({signal}),loadOriginalStockHeavyHit(),loadOriginalBleachAssistPortal({signal})]);
 const close=()=>{actor?.dispose();heavy?.dispose();portal?.dispose();};
 if(signal?.aborted||!isOriginalBleachAssistPortal(portal)||!isOriginalYachiruAssist(actor)||!isVerifiedOriginalStockHeavyHit(heavy)){close();return null;}
 const p=Object.freeze({actor,portal,heavy,face:actor.face,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
