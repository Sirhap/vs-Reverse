import {loadOriginalYachiruAssist,isOriginalYachiruAssist} from "./original-stock-yachiru-assist.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
const own=new WeakSet();
export const isTrainingYachiruAssistResources=p=>own.has(p)&&isOriginalYachiruAssist(p.actor)&&isVerifiedOriginalStockHeavyHit(p.heavy);
export async function loadTrainingYachiruAssistResources({id,seat,signal}={}){
 if(id!=="yachiru"||seat!==1||signal?.aborted)return null;
 const [actor,heavy]=await Promise.all([loadOriginalYachiruAssist({signal}),loadOriginalStockHeavyHit()]);
 const close=()=>{actor?.dispose();heavy?.dispose();};
 if(signal?.aborted||!isOriginalYachiruAssist(actor)||!isVerifiedOriginalStockHeavyHit(heavy)){close();return null;}
 const p=Object.freeze({actor,heavy,face:actor.face,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
