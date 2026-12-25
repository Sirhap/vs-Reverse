// Original Mode12 team configuration only. A planned LoadingState queue does
// not mean its fighters, battle host, selection order UI or swap are loaded.
import {isStockMode12MapConfirmation,freezeStockTeamPair} from "./stock-map-select-state.mjs";
import {isVerifiedOriginalAssistSelectionContents} from "./original-assist-selection-contents.mjs";
import {isVerifiedOriginalSelectionContents} from "./original-selection-contents.mjs";
import {isVerifiedOriginalLoadingCatalog} from "./original-loading-catalog.mjs";
const own=new WeakSet(),f=Object.freeze;
export const isOriginalTeamSelectionPlan=value=>own.has(value);
export function createStockTeamSelectionPlan(confirmation,catalog,assistContents,fighterContents){
 if(!isStockMode12MapConfirmation(confirmation)||!isVerifiedOriginalLoadingCatalog(catalog)||!isVerifiedOriginalAssistSelectionContents(assistContents)||!isVerifiedOriginalSelectionContents(fighterContents))return null;
 const {fighters,assists,mapId}=confirmation;
 if(!fighters.every(team=>team.every(id=>Object.hasOwn(catalog.fighterModel,id)))||!Object.hasOwn(catalog.mapModel,mapId))return null;
 // LoadingState.build() uses p1.fighter1/2/3 then p2.fighter1/2/3;
 // duplicate opponents are distinct instances, cached under p1_id/p2_id.
 const jobs=[],tracks=[];
 for(let seat=1;seat<=2;seat++)for(const [index,id] of fighters[seat-1].entries()){
  const d=catalog.fighterModel[id],slot=fighterContents.grid.slots.find(slot=>slot.id===id&&!slot.random);
  if(!slot||![0,1].includes(slot.comicType))return null;
  jobs.push(f({kind:"fighter",id,seat,index,comicType:slot.comicType,cacheKey:"p"+seat+"_"+id,label:"正在加载角色："+d.name}));
  if(d.bgm)tracks.push(f({id,url:d.bgm,rate:d.bgmRate}));
 }
 for(let seat=1;seat<=2;seat++){
  const id=assists[seat-1],d=assistContents.grid.slots.find(slot=>slot.id===id&&!slot.random);
  if(!d)return null;
  jobs.push(f({kind:"assist",id,seat,cacheKey:"p"+seat+"FighterGroup.fuzhu",label:"正在加载辅助角色："+(catalog.fighterModel[id]?.name??id)}));
 }
 const map=catalog.mapModel[mapId];jobs.push(f({kind:"map",id:mapId,label:"正在加载场景："+map.name}));
 if(tracks.length){
  if(map.bgm)tracks.push(f({id:"map",url:map.bgm,rate:1}));
  jobs.push(f({kind:"fight-bgm",id:null,tracks:f(tracks),label:"正在加载BGM"}));
 }
 const plan=f({mode:12,phase:"awaiting-team-loader",fighters:freezeStockTeamPair(fighters),assists:f([...assists]),mapId,
  jobs:f(jobs),completed:0,orderSelected:false,battleReady:false});own.add(plan);return plan;
}
