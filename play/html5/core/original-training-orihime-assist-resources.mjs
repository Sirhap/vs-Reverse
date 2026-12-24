import {loadOriginalOrihimeAssist,isOriginalOrihimeAssist} from "./original-stock-orihime-assist.mjs";
const own=new WeakSet();
export const isTrainingOrihimeAssistResources=p=>own.has(p)&&isOriginalOrihimeAssist(p.actor);
export async function loadTrainingOrihimeAssistResources({id,seat,signal}={}){
 if(id!=="orihime"||seat!==1||signal?.aborted)return null;
 const actor=await loadOriginalOrihimeAssist({signal});
 if(signal?.aborted||!isOriginalOrihimeAssist(actor)){actor?.dispose();return null;}
 const p=Object.freeze({actor,face:actor.face,dispose(){if(own.delete(p))actor.dispose();}});own.add(p);return p;
}
