// Original R3 resource components and exact post-Winner late-stage resources.
// The existing owner certifies media only; never a loading/clock/actor/result.
import {readStockArcadeBleachStage} from './stock-arcade-mission.mjs';
import {readStockArcadeOppositeWinnerSource,isStockArcadeOppositeWinnerJob} from './stock-arcade-opposite-stage-source.mjs';
import {isOriginalIchigoWanjieMotion,isOriginalIchigoWanjieFirstJ,isOriginalIchigoWanjieEncounter} from './original-stock-ichigo-wanjie.mjs';
import {isOriginalByakuyaMotion,isOriginalByakuyaFirstJ,isOriginalByakuyaReactions} from './original-stock-byakuya.mjs';
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from './original-arcade-second-stage.mjs';
import {isOriginalArcadeCandidateDash} from './original-arcade-candidate-dash.mjs';
import {loadOriginalRukiaTrainingResource,isOriginalRukiaTrainingResource} from './original-rukia-training-resources.mjs';
import {loadOriginalRukiaTeamIntro,isOriginalRukiaTeamIntro} from './original-stock-rukia-team-intro.mjs';
import {isOriginalStockRukiaShikaiDefinition} from './original-stock-rukia-shikai-definition.mjs';
import {isOriginalStockRukiaShikaiWalk} from './original-stock-rukia-shikai-walk.mjs';
import {isOriginalStockRukiaShikaiJump} from './original-stock-rukia-shikai-jump.mjs';
import {isOriginalStockRukiaShikaiJ1} from './original-stock-rukia-shikai-j1.mjs';
import {isOriginalStockRukiaShikaiHurt} from './original-stock-rukia-shikai-hurt.mjs';
import {isOriginalStockRukiaWankai} from './original-stock-rukia-wankai.mjs';
import {loadOriginalRukiaShikaiReactions,isOriginalRukiaShikaiReactions} from './original-stock-rukia-shikai-reactions.mjs';
import {loadOriginalMode21KonPacks} from './original-mode21-kon-resources.mjs';
import {loadTrainingUryuuAssistResources,isTrainingUryuuAssistResources} from './original-training-uryuu-assist-resources.mjs';
import {loadOriginalMode40LiuhunjiePack,isVerifiedOriginalMode40LiuhunjiePack} from './original-mode40-liuhunjie-resources.mjs';
import {isVerifiedOriginalLoadingCatalog} from './original-loading-catalog.mjs';
import {createStockInitialLoading} from './stock-initial-loading-state.mjs';
import {verifyStockTeamAssistMedia} from './stock-loading-fighter-executor.mjs';
import {loadOriginalFightBgmTrack,isVerifiedOriginalFightBgmTrack,getOriginalFightBgmBuffer} from './original-stock-fight-bgm.mjs';
const f=Object.freeze,owners=new WeakMap();
export function readArcadeBleachThirdStage(m){return m?.index===2?readStockArcadeBleachStage(m):null;}
function permitted(m,job){
 if([3,4,5,6,7].includes(m?.index))return isStockArcadeOppositeWinnerJob(m,job)&&!(job.kind==='fighter'&&job.seat===1);
 if(!readArcadeBleachThirdStage(m))return false;
 const {kind,id,seat}=job??{};
 if(kind==='fighter')return seat===2&&id===m.p2.fighter;
 if(kind==='assist')return seat===1&&id===m.p1.assister||seat===2&&id===m.p2.assister;
 if(kind==='map')return seat===null&&id===m.map;
 return kind==='fight-bgm'&&seat===null&&id===null;
}
const dispose=(kind,pack)=>{
 if(!pack)return;
 const parts=kind==='map'||kind==='assist'&&typeof pack.dispose==='function'?[pack]:kind==='fight-bgm'?pack:Object.values(pack);
 for(const p of new Set(parts)){if(p?.dispose)p.dispose();else for(const image of Object.values(p?.images??{}))image.close();}
};
function trackPlan(m,catalog){
 if(!isVerifiedOriginalLoadingCatalog(catalog))return null;
 const {fighterModel,mapModel}=catalog,state=createStockInitialLoading({mode:20,fighters:[m.p1.fighter,m.p2.fighter],assists:[m.p1.assister,m.p2.assister],mapId:m.map,fighterModel,mapModel},{mode:20});
 return state.bgmTracks.length===2&&state.mapBgm?f([...state.bgmTracks,f({id:'map',url:state.mapBgm,rate:1})]):null;
}
const matchesTrack=(p,t)=>isVerifiedOriginalFightBgmTrack(p)&&p.id===t.id&&p.url===t.url&&p.rate===t.rate&&getOriginalFightBgmBuffer(p)?.length===p.frames;
function verified(kind,id,p,tracks,mission){
 if(!p)return false;
 const source=[3,4,5,6,7].includes(mission?.index)?readStockArcadeOppositeWinnerSource(mission):null;
 if(source){
   if(kind==='fighter')return id===source.p2.fighter&&source.enemyFactory?.owns(p.stageTwo,id)===true;
   if(kind==='assist')return id==='kon'?verifyStockTeamAssistMedia(id,p):id===source.p2.assister&&source.enemyAssist.owns(p);
   if(kind==='map')return id===source.stage.map&&p.scene===id&&source.map.owns(p);
 }
 if(kind==='fighter'){
   const entry=p.stageTwo;
   if(id==='ichigo_wanjie')return isOriginalArcadeSecondFighter(entry,id)&&isOriginalArcadeCandidateDash(entry.dash,id)&&isOriginalIchigoWanjieMotion(entry.movement)&&isOriginalIchigoWanjieFirstJ(entry.firstJ)&&isOriginalIchigoWanjieEncounter(entry.reactions);
   if(id==='byakuya')return isOriginalArcadeSecondFighter(entry,id)&&isOriginalArcadeCandidateDash(entry.dash,id)&&isOriginalByakuyaMotion(entry.movement)&&isOriginalByakuyaFirstJ(entry.firstJ)&&isOriginalByakuyaReactions(entry.reactions);
   if(id!=='rukia_shijie')return false;
   const r=p.rukia;
   return isOriginalRukiaTrainingResource(r,id)&&isOriginalStockRukiaWankai(r.wankai)&&isOriginalStockRukiaShikaiDefinition(r.shikai)&&isOriginalStockRukiaShikaiWalk(r.shikaiWalk)&&isOriginalStockRukiaShikaiJump(r.shikaiJump)&&isOriginalStockRukiaShikaiJ1(r.shikaiJ1)&&isOriginalStockRukiaShikaiHurt(r.shikaiHurt)&&isOriginalRukiaTeamIntro(p.rukiaIntro,id)&&isOriginalRukiaShikaiReactions(p.reactions);
 }
 if(kind==='assist')return id==='kon'?verifyStockTeamAssistMedia(id,p):id==='uryuu'&&isTrainingUryuuAssistResources(p);
 if(kind==='map')return id==='liuhunjie'&&isVerifiedOriginalMode40LiuhunjiePack(p)&&p.scene===id;
 return Array.isArray(p)&&tracks?.length===p.length&&p.every((pack,i)=>matchesTrack(pack,tracks[i]));
}
export function ownsOriginalArcadeBleachThirdResource(record,mission,job){
 const p=owners.get(record);
 return !!p&&p.mission===mission&&permitted(mission,job)&&record.kind===job.kind&&record.id===job.id&&record.seat===job.seat&&
   verified(record.kind,record.id,record.pack,p.tracks,mission)&&(!p.mapRecord||ownsOriginalArcadeBleachThirdResource(p.mapRecord,mission,{kind:'map',id:mission.map,seat:null}));
}
async function enemy(id,signal){
 const options={signal};
 if(id==='rukia_shijie'){
   const [body,intro,reactions]=await Promise.all([loadOriginalRukiaTrainingResource({id,seat:1,signal}),loadOriginalRukiaTeamIntro({id,signal}),loadOriginalRukiaShikaiReactions(options)]);
   return f({rukia:body?.rukia,rukiaIntro:intro,reactions});
 }
 return ['ichigo_wanjie','byakuya'].includes(id)?f({stageTwo:await loadOriginalArcadeSecondFighter({id,seat:2,signal})}):null;
}
export async function loadOriginalArcadeBleachThirdResource({mission,catalog,job,signal,mapRecord}={}){
 if(signal?.aborted||!permitted(mission,job))return null;
 const {kind,id,seat}=job;let pack=null,tracks=null;
 try{
   const source=[3,4,5,6,7].includes(mission.index)?readStockArcadeOppositeWinnerSource(mission):null;
   if(kind==='fighter')pack=source?f({stageTwo:await source.enemyFactory.load({id,seat:source.enemyFactory.sourceSeat,signal})}):await enemy(id,signal);
   // The existing factory seat is its canonical training source, not the
   // actual P2 identity. The fresh pack is owned only by the stage/seat below.
   else if(kind==='assist')pack=id==='kon'?await loadOriginalMode21KonPacks({id,seat:1,signal}):source?await source.enemyAssist.load({id,seat:source.enemyAssist.sourceSeat,signal}):await loadTrainingUryuuAssistResources({id,seat:1,signal});
   else if(kind==='map')pack=source?await source.map.load({id,signal}):await loadOriginalMode40LiuhunjiePack({id,signal});
   else{
     tracks=trackPlan(mission,catalog);
     if(!tracks||!ownsOriginalArcadeBleachThirdResource(mapRecord,mission,{kind:'map',id:mission.map,seat:null}))return null;
     pack=[];
     for(const track of tracks){if(signal?.aborted||!permitted(mission,job))break;const p=await loadOriginalFightBgmTrack({...track,mapPack:mapRecord.pack,signal});pack.push(p);if(!matchesTrack(p,track))break;}
     pack=f(pack);
   }
   if(signal?.aborted||!permitted(mission,job)||!verified(kind,id,pack,tracks,mission)){dispose(kind,pack);return null;}
   const result=f({kind,id,seat,pack,dispose(){if(owners.delete(result))dispose(kind,pack);}});
   owners.set(result,{mission,tracks,mapRecord:kind==='fight-bgm'?mapRecord:null});
   if(!ownsOriginalArcadeBleachThirdResource(result,mission,job)){result.dispose();return null;}
   return result;
 }catch{dispose(kind,pack);return null;}
}
