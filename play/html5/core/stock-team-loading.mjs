// LoadingState.build/loadNext/loadFin. Mode 12 has six independent FighterMain
// records and two assisters; this resource queue is not a fighter order or host.
import {isOriginalTeamSelectionPlan} from "./stock-team-selection.mjs";
import {verifyStockTeamFighterMedia,verifyStockTeamAssistMedia,verifyStockTeamMapMedia} from "./stock-loading-fighter-executor.mjs";
import {loadOriginalMode21FighterPacks} from "./original-mode21-fighter-resources.mjs";
import {loadOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {loadOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {loadOriginalRukiaTrainingResource} from "./original-rukia-training-resources.mjs";
import {loadOriginalMode21KonPacks} from "./original-mode21-kon-resources.mjs";
import {loadOriginalMode21GarraPacks} from "./original-mode21-garra-resources.mjs";
import {isVerifiedOriginalFightBgmTrack,getOriginalFightBgmBuffer,loadOriginalFightBgmTrack} from "./original-stock-fight-bgm.mjs";
const frozen=Object.freeze,receiptsOwned=new WeakMap(),snapshotOwners=new WeakMap();
export const isStockTeamLoadingSnapshot=(snapshot,plan)=>snapshotOwners.get(snapshot)===plan&&isOriginalTeamSelectionPlan(plan);
export const isStockTeamLoadingReceipt=(receipt,plan)=>receiptsOwned.get(receipt)===plan&&isOriginalTeamSelectionPlan(plan);

async function readFighter({id,signal}){
 // These existing factories expose source roles through their old preview seat
 // parameter. Pass only the canonical factory role; cache ownership below always
 // uses the actual selected team seat and creates a fresh pack for each member.
 if(id==="ichigo"||id==="naruto")return loadOriginalMode21FighterPacks({id,seat:id==="ichigo"?1:2,signal});
 if(id==="rukia"||id==="rukia_shijie")return loadOriginalRukiaTrainingResource({id,seat:1,signal});
 if(id==="sasuke"||id==="sakura")return {candidate:await loadOriginalArcadeCandidateEntry({id,seat:2,signal,combat:true})};
 return {stageTwo:await loadOriginalArcadeSecondFighter({id,seat:2,signal})};
}
const readAssist=({id,signal})=>id==="kon"?loadOriginalMode21KonPacks({id,seat:1,signal}):
 id==="garra"?loadOriginalMode21GarraPacks({id,seat:2,signal}):null;

function packParts(job,value){
 if(job.kind==="map")return value?[value]:[];
 if(job.kind==="fight-bgm")return value??[];
 if(!value)return [];
 return Object.values(value).filter(p=>p&&typeof p==="object");
}
const disposeParts=parts=>parts.forEach(p=>p?.dispose?.());

export function createStockTeamLoading(plan,{now,clock=()=>performance.now(),loadMap,loadFighter=readFighter,loadAssist=readAssist,loadBgm=loadOriginalFightBgmTrack}={}){
 if(!isOriginalTeamSelectionPlan(plan)||!Number.isFinite(now)||typeof loadMap!=="function")throw TypeError("Verified original Mode12 selection and clock required");
 const controller=new AbortController(),{signal}=controller,cache=new Map(),retained=new Set(),records=[],events=[];
 let phase="delay",activeJob=null,dispatched=0,completed=0,message=null,error=null,panelY=0,panelAt=null,mapPack=null,barScale=1,lastNow=now;
 const emit=(type,values={})=>events.push(frozen({type,...values}));
 const disposeNew=parts=>disposeParts(parts.filter(p=>!retained.has(p)));
 function fail(job,reason){
   if(signal.aborted)return;
   phase="failed";error=frozen({job,reason});emit("team-load-failed",error);message=job.label+"：素材未通过验证";
 }
 function dispatch(){
   if(signal.aborted||phase==="failed")return;
   const job=plan.jobs[dispatched];
   if(!job){phase="panel-in";panelAt=clock();activeJob=null;emit("team-panel-in",{at:panelAt});return;}
   activeJob=job;dispatched++;phase="loading";message=job.label+"("+dispatched+"/"+plan.jobs.length+")";
   emit("team-load-job",{job,number:dispatched,total:plan.jobs.length,at:clock()});
   void (async()=>{
     let value=null,valid=false;
     try{
       if(job.kind==="fighter"){value=await loadFighter({...job,signal});valid=verifyStockTeamFighterMedia(job.id,value);}
       else if(job.kind==="assist"){value=await loadAssist({...job,signal});valid=verifyStockTeamAssistMedia(job.id,value);}
       else if(job.kind==="map"){value=await loadMap({...job,signal});valid=verifyStockTeamMapMedia(job.id,value);}
       else if(job.kind==="fight-bgm"){
         value=[];valid=true;
         for(const track of job.tracks){
           const pack=await loadBgm({...track,mapPack,signal});value.push(pack);
           if(!isVerifiedOriginalFightBgmTrack(pack)||pack.id!==track.id||pack.url!==track.url||pack.rate!==track.rate||!getOriginalFightBgmBuffer(pack)?.length){valid=false;break;}
           emit("team-bgm-track",{id:track.id,frames:pack.frames,sampleRate:pack.sampleRate,rate:pack.rate});
         }
       }
     }catch{valid=false;}
     const parts=packParts(job,value);
     if(signal.aborted){disposeNew(parts);return;}
     if(!valid||parts.length===0||parts.some(p=>retained.has(p))||new Set(parts).size!==parts.length){
       disposeNew(parts);fail(job,"original-resource-unverified");return;
     }
     parts.forEach(p=>retained.add(p));
     if(job.cacheKey)cache.set(job.cacheKey,value);
     if(job.kind==="map")mapPack=value;
     const receipt=frozen({kind:job.kind,id:job.id,seat:job.seat??null,index:job.index??null,cacheKey:job.cacheKey??null,parts:parts.length,
       ...(job.kind==="fight-bgm"?{tracks:job.tracks}:{}),sourceVerified:true});
     receiptsOwned.set(receipt,plan);records.push(receipt);
     completed++;barScale=1;emit("team-load-complete",{receipt,completed,at:clock()});
     dispatch();
   })();
 }
 function tick(at){
   if(signal.aborted||!Number.isFinite(at)||at<lastNow)return;
   lastNow=at;
   if(phase==="delay"&&at-now>=1000)dispatch();
   if(phase==="panel-in"&&panelAt!==null){
     const progress=Math.max(0,Math.min(1,(at-panelAt)/1000));panelY=80*(1-(1-progress)**2);
     if(at-panelAt>=1000){panelY=80;phase="panel-hold";emit("team-panel-hold",{at:panelAt+1000});}
   }
   if(phase==="panel-hold"&&at-panelAt>=3000){
     phase="awaiting-team-order";emit("team-loading-ready",{at,completed});
   }
 }
 const state=()=>{const snapshot=frozen({mode:12,phase,entered:now,lastNow,fighters:plan.fighters,assists:plan.assists,mapId:plan.mapId,
   total:plan.jobs.length,completed,dispatched,panelY,barScale,message,activeJob,error,orderSelected:false,battleReady:false,
   resourcesReady:phase==="awaiting-team-order",receipts:frozen([...records]),cacheKeys:frozen([...cache.keys()]),events:frozen([...events])});snapshotOwners.set(snapshot,plan);return snapshot;};
 const session=frozen({tick,snapshot:state,dispose(){if(signal.aborted)return;controller.abort();phase="disposed";for(const receipt of records)receiptsOwned.delete(receipt);disposeParts([...retained]);retained.clear();cache.clear();}});
 return session;
}
