// R2 source media only. This authenticates the actual drawn member and the
// fixed source jobs, not a battle, a loading callback or a round result.
import {readStockArcadeBleachStage} from './stock-arcade-mission.mjs';
import {loadOriginalMode21FighterPacks} from './original-mode21-fighter-resources.mjs';
import {loadOriginalArcadeSecondFighter} from './original-arcade-second-stage.mjs';
import {loadOriginalRukiaTrainingResource} from './original-rukia-training-resources.mjs';
import {loadOriginalRukiaTeamIntro} from './original-stock-rukia-team-intro.mjs';
import {loadOriginalStockRukiaJ1Audio} from './original-stock-rukia-j1-audio.mjs';
import {loadOriginalRukiaReactions,isOriginalRukiaReactions} from './original-stock-rukia-reactions.mjs';
import {loadOriginalIntroActors,isVerifiedOriginalIntroActors} from './original-intro-actors.mjs';
import {loadOriginalGroundKoArt,isVerifiedOriginalGroundKoArt} from './original-ground-ko-art.mjs';
import {loadOriginalWinnerActors,isVerifiedOriginalWinnerActors,ORIGINAL_WINNER_ACTOR_MANIFEST} from './original-winner-actors.mjs';
import {loadOriginalWinnerAudio,isVerifiedOriginalWinnerAudio} from './original-winner-audio.mjs';
import {loadOriginalFirstJFx,isVerifiedOriginalFirstJFx} from './original-first-j-fx.mjs';
import {isOriginalRenjiMotion,isOriginalRenjiFirstJ,isOriginalRenjiReactions} from './original-stock-renji.mjs';
import {loadOriginalMode21KonPacks} from './original-mode21-kon-resources.mjs';
import {loadOriginalMode21XianshiPack} from './original-mode21-xianshi-resources.mjs';
import {isVerifiedOriginalLoadingCatalog} from './original-loading-catalog.mjs';
import {createStockInitialLoading} from './stock-initial-loading-state.mjs';
import {verifyStockTeamFighterMedia,verifyStockTeamAssistMedia,verifyStockTeamMapMedia} from './stock-loading-fighter-executor.mjs';
import {loadOriginalFightBgmTrack,isVerifiedOriginalFightBgmTrack,getOriginalFightBgmBuffer} from './original-stock-fight-bgm.mjs';
const f=Object.freeze,owners=new WeakMap();
const second=m=>m?.index===1&&readStockArcadeBleachStage(m);
function permitted(m,job){
 if(!second(m))return false;
 const {kind,id,seat}=job??{};
 if(kind==='fighter')return seat===2&&id===m.p2.fighter;
 if(kind==='assist')return seat===1&&id===m.p1.assister||seat===2&&id===m.p2.assister;
 if(kind==='map')return seat===null&&id===m.map;
 return kind==='fight-bgm'&&seat===null&&id===null;
}
function parts(kind,pack){return !pack?[]:kind==='map'?[pack]:kind==='fight-bgm'?pack:Object.values(pack);}
const dispose=(kind,pack)=>new Set(parts(kind,pack)).forEach(p=>{
 if(p?.dispose)p.dispose();else for(const image of Object.values(p?.images??{}))image.close();
});
function trackPlan(m,catalog){
 if(!isVerifiedOriginalLoadingCatalog(catalog))return null;
 const {fighterModel,mapModel}=catalog,state=createStockInitialLoading({mode:20,fighters:[m.p1.fighter,m.p2.fighter],
   assists:[m.p1.assister,m.p2.assister],mapId:m.map,fighterModel,mapModel},{mode:20});
 // Same LoadingState's original P1/P2 order followed by map after successful
 // map callback; no track lottery or source playback occurs in this adapter.
 return state.bgmTracks.length===2&&state.mapBgm?f([...state.bgmTracks,f({id:'map',url:state.mapBgm,rate:1})]):null;
}
const matchesTrack=(p,t)=>isVerifiedOriginalFightBgmTrack(p)&&p.id===t.id&&p.url===t.url&&p.rate===t.rate&&getOriginalFightBgmBuffer(p)?.length===p.frames;
function media(kind,id,pack,tracks){
 if(kind==='fighter'){
   if(!verifyStockTeamFighterMedia(id,pack))return false;
   if(id==='ichigo')return isVerifiedOriginalIntroActors(pack.arcadeIntro)&&isVerifiedOriginalGroundKoArt(pack.arcadeKo)&&
     isVerifiedOriginalWinnerActors(pack.arcadeWinner)&&isVerifiedOriginalWinnerAudio(pack.arcadeWinnerAudio)&&isVerifiedOriginalFirstJFx(pack.arcadeFirstJFx)&&
     [pack.arcadeIntro,pack.arcadeKo,pack.arcadeWinner].every(p=>p.images.ichigo.width>0);
   if(id==='rukia')return isOriginalRukiaReactions(pack.rukiaReactions)&&pack.rukiaJ1Audio?.length===8064&&pack.rukiaJ1Audio?.sampleRate===44100;
   return id==='renji'&&isOriginalRenjiMotion(pack.stageTwo.movement)&&isOriginalRenjiFirstJ(pack.stageTwo.firstJ)&&isOriginalRenjiReactions(pack.stageTwo.reactions);
 }
 if(kind==='assist')return verifyStockTeamAssistMedia(id,pack);
 if(kind==='map')return verifyStockTeamMapMedia(id,pack);
 return Array.isArray(pack)&&tracks?.length===pack.length&&pack.every((p,i)=>matchesTrack(p,tracks[i]));
}
export function ownsOriginalArcadeBleachSecondResource(record,mission,job){
 const p=owners.get(record);
 return !!p&&p.mission===mission&&permitted(mission,job)&&record.kind===job.kind&&record.id===job.id&&record.seat===job.seat&&
   media(record.kind,record.id,record.pack,p.tracks)&&(!p.mapRecord||ownsOriginalArcadeBleachSecondResource(p.mapRecord,mission,{kind:'map',id:mission.map,seat:null}));
}
async function enemy(id,signal){
 // Legacy factories use canonical source-role arguments, not actual combat
 // seats. Fresh source packs here are owned by the real stage/P2 record below.
 if(id==='ichigo'){
   const [body,arcadeIntro,arcadeKo,arcadeWinner,arcadeWinnerAudio,arcadeFirstJFx]=await Promise.all([
     loadOriginalMode21FighterPacks({id,seat:1,signal}),loadOriginalIntroActors(),loadOriginalGroundKoArt(),
     loadOriginalWinnerActors({expectedManifestSha256:ORIGINAL_WINNER_ACTOR_MANIFEST}),
     loadOriginalWinnerAudio({expectedManifestSha256:'569372acf735cd2a298f3a2097d1b2d160929d1682fc932c95018ae8c8f6b992'}),
     loadOriginalFirstJFx({expectedManifestSha256:'15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b',signal})]);
   return f({...body,arcadeIntro,arcadeKo,arcadeWinner,arcadeWinnerAudio,arcadeFirstJFx});
 }
 if(id==='rukia'){
   const [body,intro,rukiaReactions,rukiaJ1Audio]=await Promise.all([loadOriginalRukiaTrainingResource({id,seat:1,signal}),
     loadOriginalRukiaTeamIntro({id,signal}),loadOriginalRukiaReactions({signal}),loadOriginalStockRukiaJ1Audio()]);
   return f({...body,rukiaIntro:intro,rukiaReactions,rukiaJ1Audio});
 }
 return id==='renji'?f({stageTwo:await loadOriginalArcadeSecondFighter({id,seat:2,signal})}):null;
}
export async function loadOriginalArcadeBleachSecondResource({mission,catalog,job,signal,mapRecord}={}){
 if(signal?.aborted||!permitted(mission,job))return null;
 const {kind,id,seat}=job;
 let pack=null,tracks=null;
 try{
   if(kind==='fighter')pack=await enemy(id,signal);
   else if(kind==='assist')pack=await loadOriginalMode21KonPacks({id,seat:1,signal});
   else if(kind==='map')pack=await loadOriginalMode21XianshiPack({id,signal});
   else{
     tracks=trackPlan(mission,catalog);
     if(!tracks||!ownsOriginalArcadeBleachSecondResource(mapRecord,mission,{kind:'map',id:mission.map,seat:null}))return null;
     pack=[];
     for(const track of tracks){
       if(signal?.aborted||!second(mission))break;
       const p=await loadOriginalFightBgmTrack({...track,mapPack:mapRecord.pack,signal});pack.push(p);
       if(!matchesTrack(p,track))break;
     }
     pack=f(pack);
   }
   if(signal?.aborted||!permitted(mission,job)||!media(kind,id,pack,tracks)){dispose(kind,pack);return null;}
   const result=f({kind,id,seat,pack,dispose(){if(owners.delete(result))dispose(kind,pack);}});
   owners.set(result,{mission,tracks,mapRecord:kind==='fight-bgm'?mapRecord:null});
   if(!ownsOriginalArcadeBleachSecondResource(result,mission,job)){result.dispose();return null;}
   return result;
 }catch{dispose(kind,pack);return null;}
}
