// Original BVN 3.3 LoadingState. This is a callback-driven queue and timing
// boundary, not a resource loader or a playable match.
const tweenMs=1000, holdMs=2000, initialDelayMs=1000, finalPanelY=80;
const modelEntry=(table,id)=>table&&Object.hasOwn(table,id)?table[id]:null;
const nameOf=(table,id)=>modelEntry(table,id)?.name??id;
const emit=(events,event)=>events.push(Object.freeze(event));
const concreteId=id=>typeof id==="string"&&id.length>0&&!id.startsWith("random");
const job=(kind,id,seat,label,hasProgress)=>Object.freeze({kind,id,seat,label,hasProgress});
const readonly=arr=>Object.freeze(arr);
const unit=value=>Math.max(0,Math.min(1,value));
const identity=value=>Number.isFinite(value)?value:null;
const ownedStates=new WeakSet();
const receiptMode=(mode,fighters)=>mode===40||mode===20||mode===22&&fighters?.[0]==="sasuke";
function completeState(state){
  if(!receiptMode(state.mode,state.fighters))return state;
  const owned=Object.freeze(state);ownedStates.add(owned);return owned;
}
export const isStockMode40InitialLoadingState=state=>state?.mode===40&&ownedStates.has(state);
export function isStockMode40LoadingReady(state){
  return state?.mode===40&&isStockReceiptedLoadingReady(state);
}
export function isStockReceiptedLoadingReady(state){
  return ownedStates.has(state)&&state.phase==="ready-boundary"&&state.completed===6&&state.total===6&&
    state.completedJobs.length===6&&state.completedJobs.slice(0,5).every((job,i)=>job===state.queue[i])&&
    state.completedJobs[5].kind==="fight-bgm"&&state.completedJobs[5].tracks===state.bgmTracks;
}

function pair(ids,label){
  if(!Array.isArray(ids)||ids.length!==2||!ids.every(concreteId)){
    throw new TypeError(`Both mode21 ${label} must have been selected`);
  }
  return readonly([...ids]);
}

export function createStockInitialLoading({fighters,assists,mapId,fighterModel,mapModel},{now=0,barScale=null,panelY=null,mode=21}={}){
  if(![20,21,22,40].includes(mode))throw new TypeError("Original loading scene mode required");
  fighters=pair(fighters,"fighters");
  assists=pair(assists,"assists");
  if(!concreteId(mapId))throw new TypeError("A concrete map must have been selected");
  if(!Number.isFinite(now))throw new TypeError("Finite loading clock required");
  const bgmTracks=[];
  const jobs=fighters.map((id,i)=>{
    const data=modelEntry(fighterModel,id);
    if(typeof data?.bgm==="string"&&data.bgm)bgmTracks.push(Object.freeze({id,url:data.bgm,rate:data.bgmRate}));
    return job("fighter",id,i+1,"正在加载角色："+nameOf(fighterModel,id),true);
  });
  for(const [i,id] of assists.entries()){
    // LoadingState uses FighterModel (not AssisterModel) for this display name.
    jobs.push(job("assist",id,i+1,"正在加载辅助角色："+nameOf(fighterModel,id),true));
  }
  jobs.push(job("map",mapId,null,"正在加载场景："+nameOf(mapModel,mapId),false));
  // The queue length is fixed at build. A map-only BGM cannot add this job.
  if(bgmTracks.length)jobs.push(job("fight-bgm",null,null,"正在加载BGM",true));
  const mapBgm=modelEntry(mapModel,mapId)?.bgm;
  return completeState({mode,phase:"delay",entered:now,lastNow:now,fighters,assists,mapId,queue:readonly(jobs),
    index:-1,total:jobs.length,completed:0,bgmTracks:readonly(bgmTracks),mapBgm,activeJob:null,message:null,
    barScale:identity(barScale),panelStartY:identity(panelY),panelY:identity(panelY),panelProgress:0,panelStarted:null,
    ...(receiptMode(mode,fighters)?{completedJobs:readonly([]),completedReceipts:readonly([])}:{}),error:null,events:readonly([])});
}

function next(s,now,events){
  const index=s.index+1;
  if(index===s.total){
    s.phase="panel-in";s.panelStarted=now;s.activeJob=null;
    emit(events,{type:"loading-panel-in",at:now});
    return;
  }
  const base=s.queue[index];
  const activeJob=base.kind==="fight-bgm"?Object.freeze({...base,tracks:s.bgmTracks}):base;
  s.phase="loading";s.index=index;s.activeJob=activeJob;
  s.message=`${activeJob.label}(${index+1}/${s.total})`;
  emit(events,{type:"load-job",job:activeJob,number:index+1,total:s.total,message:s.message});
}

function onCallback(s,now,cb,events){
  if(!cb||s.activeJob!==cb.job)return;
  if(cb.type==="progress"&&s.activeJob.hasProgress&&Number.isFinite(cb.value)){
    // Source uses per-resource progress directly (BGM's aggregate is unused).
    s.barScale=cb.value;
    emit(events,{type:"load-progress",job:s.activeJob,value:cb.value});
  }else if(cb.type==="complete"){
    const resultJob=s.activeJob;
    if(resultJob.kind==="map"&&typeof s.mapBgm==="string"&&s.mapBgm){
      s.bgmTracks=readonly([...s.bgmTracks,Object.freeze({id:"map",url:s.mapBgm,rate:1})]);
    }
    s.completed++;
    if(receiptMode(s.mode,s.fighters)){
      s.completedJobs=readonly([...s.completedJobs,resultJob]);
      // Resource verification belongs to the signed executor. Preserve
      // the actual evidence object identity; do not manufacture a token.
      s.completedReceipts=readonly([...s.completedReceipts,cb.receipt??null]);
    }
    emit(events,{type:"load-complete",job:resultJob,completed:s.completed});
    next(s,now,events);
  }else if(cb.type==="fail"){
    s.phase="failed";
    s.error=typeof cb.error==="string"?cb.error:null;
    emit(events,{type:"load-failed",job:s.activeJob,error:s.error});
    s.activeJob=null;
  }
}

export function updateStockInitialLoading(previous,{now,callback,cancel=false}={}){
  if(receiptMode(previous.mode,previous.fighters)&&!ownedStates.has(previous))throw new TypeError("Expected owned Mode40 loading state");
  if(!Number.isFinite(now)||now<previous.lastNow)throw new TypeError("Nondecreasing loading clock required");
  const s={...previous,lastNow:now},events=[];
  // Ignore disposed or out-of-order callbacks even if a mirrored ID is equal.
  if(cancel&&!["cancelled","failed","ready-boundary"].includes(s.phase)){
    s.phase="cancelled";s.activeJob=null;
    emit(events,{type:"loading-cancelled"});
  }
  if(s.phase==="delay"&&now-s.entered>=initialDelayMs)next(s,now,events);
  else if(s.phase==="loading")onCallback(s,now,callback,events);
  if(s.phase==="panel-in"||s.phase==="hold"){
    const elapsed=now-s.panelStarted;
    const linear=unit(elapsed/tweenMs);
    s.panelProgress=1-(1-linear)*(1-linear);
    if(s.panelStartY!==null)s.panelY=s.panelStartY+(finalPanelY-s.panelStartY)*s.panelProgress;
    if(s.phase==="panel-in"&&elapsed>=tweenMs){
      s.phase="hold";s.panelY=finalPanelY;
      emit(events,{type:"loading-panel-hold",at:s.panelStarted+tweenMs});
    }
    if(s.phase==="hold"&&elapsed>=tweenMs+holdMs){
      s.phase="ready-boundary";
      emit(events,{type:"loading-ready-boundary",at:s.panelStarted+tweenMs+holdMs});
    }
  }
  return completeState({...s,events:readonly(events)});
}
