import {loadOriginalObitoAssist,isOriginalObitoAssist} from "./original-stock-obito-assist.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalNarutoHurtVoice} from "./original-ground-ko-fx.mjs";
const own=new WeakSet();
export const isTrainingObitoAssistResources=p=>own.has(p)&&isOriginalObitoAssist(p.actor)&&isOriginalStockFireImpact(p.fire);
export async function loadTrainingObitoAssistResources({id,seat,signal}={}){
 if(id!=="obito"||seat!==1||signal?.aborted)return null;
 const [actor,fire,hurtVoice]=await Promise.all([loadOriginalObitoAssist({signal}),loadOriginalStockFireImpact({signal}),loadOriginalNarutoHurtVoice({signal})]);
 const close=()=>{actor?.dispose();fire?.dispose();};
 if(signal?.aborted||!isOriginalObitoAssist(actor)||!isOriginalStockFireImpact(fire)||!hurtVoice){close();return null;}
 const p=Object.freeze({actor,fire,hurtVoice,face:actor.face,dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
