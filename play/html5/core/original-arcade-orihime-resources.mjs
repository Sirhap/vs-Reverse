// Enemy Orihime's source is comic_type 0, including portal sound/producer.
import {loadOriginalOrihimeAssist,isOriginalOrihimeAssist} from "./original-stock-orihime-assist.mjs";
import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
const own=new WeakSet();
export const isOriginalArcadeOrihime=p=>own.has(p)&&isOriginalOrihimeAssist(p.actor)&&isOriginalBleachAssistPortal(p.portal);
export async function loadOriginalArcadeOrihime({id,seat,signal}={}){
 if(id!=="orihime"||seat!==2||signal?.aborted)return null;
 const [actor,portal]=await Promise.all([loadOriginalOrihimeAssist({signal}),loadOriginalBleachAssistPortal({signal})]);
 const close=()=>{actor?.dispose?.();portal?.dispose?.();};
 if(signal?.aborted||!isOriginalOrihimeAssist(actor)||!isOriginalBleachAssistPortal(portal)){close();return null;}
 const p=Object.freeze({id,seat,actor,portal,face:actor.face,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
