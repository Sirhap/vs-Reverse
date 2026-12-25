
// BVN 3.3 Mode 21 MapSelectUI. The loading handoff is a boundary, not a fight.
const actions=Object.freeze(["left","right","confirm"]);
const targets=new Set(["left","right","center"]);
const menuIds=Object.freeze(["random","xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao","jianchang",
  "zoulang","muyecun","wenquan","pubu","louding","yuzhibocun","senlin","wuyingcun"]);
const entranceMs=300;
// Flash retries index 0 indefinitely. Yield on an abnormally long streak without
// losing the input, narrowing the XML array, or blocking the browser.
const randomLimit=32;
const emit=(events,e)=>events.push(Object.freeze(e));
const mode40Confirmations=new WeakSet(),mode12Confirmations=new WeakSet(),mode12Maps=new WeakSet();
export const isStockMode12MapConfirmation=cue=>mode12Confirmations.has(cue);
const mode40Maps=new WeakSet();
export const isStockMode40MapConfirmation=cue=>mode40Confirmations.has(cue);
function finish(state){
  if(state.mode!==40&&state.mode!==12)return state;
  state.latch=Object.freeze(state.latch);
  const owned=Object.freeze(state);(state.mode===12?mode12Maps:mode40Maps).add(owned);return owned;
}

export function stockMapSelectEntrance(elapsed){
  if(elapsed<=0)return 0;
  if(elapsed>=entranceMs)return 1;
  const t=elapsed/entranceMs-1;
  const back=1.70158;
  return t*t*((back+1)*t+back)+1;
}

export const validStockTeam=team=>Array.isArray(team)&&team.length===3&&new Set(team).size===3&&team.every(id=>typeof id==="string"&&id&&!id.startsWith("random"));
export const freezeStockTeamPair=teams=>{
 if(!Array.isArray(teams)||teams.length!==2||!teams.every(validStockTeam))throw TypeError("Both original teams require three distinct members");
 return Object.freeze(teams.map(team=>Object.freeze([...team])));
};

const pair=(values,label)=>{
  if(!Array.isArray(values)||values.length!==2||values.some(id=>typeof id!=="string"||!id))
    throw new TypeError(`Both mode21 ${label} must have been selected`);
  return Object.freeze([...values]);
};

export function createStockMapSelect(maps,{now=0,latches=[],fighters,assists,mode=21,initialMapId="random"}={}){
  if(![12,21,22,40].includes(mode))throw new TypeError("Unsupported original map selection mode");
  if(!Array.isArray(maps)||maps.length!==menuIds.length||
    !menuIds.every((id,i)=>maps[i]?.id===id&&Boolean(maps[i].random)===(i===0))){
    throw new TypeError("Original mode21 map order required");
  }
  const index=menuIds.indexOf(initialMapId);
  if(index===-1)throw new TypeError("Unknown initial map");
  const resolved=[12,40].includes(mode)?Object.freeze(maps.map(map=>Object.freeze({...map}))):maps;
  return finish({maps:resolved,mode,entered:now,phase:"enter",index,mapId:maps[index].id,selected:null,events:[],
    fighters:mode===12?freezeStockTeamPair(fighters):pair(fighters,"fighters"),assists:pair(assists,"assists"),
    latch:Object.fromEntries(actions.map(k=>[k,latches[0]?.[k]===true])),
  });
}

function navigate(state,direction,events,via){
  const delta=direction==="left"?-1:1;
  state.index=(state.index+delta+state.maps.length)%state.maps.length;
  state.mapId=state.maps[state.index].id;
  emit(events,{type:"map-change",via,target:direction,index:state.index,mapId:state.mapId,soundId:via==="keyboard"?223:224});
}
function confirm(state,events,via,random,admitChoice){
  let choice=state.maps[state.index],randomDraws=state.pendingMapRoll?.draws??0,remaining=randomLimit;
  delete state.pendingMapRoll;
  while(choice.random){
    if(remaining--===0){state.pendingMapRoll=Object.freeze({via,draws:randomDraws});return;}
    const value=random();
    if(!Number.isFinite(value)||value<0||value>=1)return;
    randomDraws++;
    choice=state.maps[Math.floor(value*state.maps.length)];
  }
  if(admitChoice&&admitChoice({seat:1,id:choice.id})!==true){
    emit(events,{type:"selection-boundary",seat:1,id:choice.id,...(randomDraws?{name:choice.name,previewId:state.mapId,randomDraws}:{})});
    return;
  }
  state.phase="loading-pending";
  state.selected=choice.id;
  const confirmed=Object.freeze({type:"map-confirm",via,soundId:224,mapId:choice.id,previewId:state.mapId,
    fighters:state.fighters,assists:state.assists,randomDraws,...(state.mode!==21?{mode:state.mode}:{})});
  if(state.mode===40)mode40Confirmations.add(confirmed);
  if(state.mode===12)mode12Confirmations.add(confirmed);
  events.push(confirmed);
}

export function updateStockMapSelect(previous,{now,animation=false,inputs=[],pointer,random=Math.random,admitChoice}={}){
  if(previous.mode===12&&!mode12Maps.has(previous)||previous.mode===40&&!mode40Maps.has(previous))throw new TypeError("Expected owned original map selector");
  const state={...previous,latch:{...previous.latch}},events=[];
  if(state.phase==="enter"&&now-state.entered>=entranceMs){
    state.phase="map";
    emit(events,{type:"map-input-ready",mode:state.mode,seat:1});
  }
  if(state.pendingMapRoll){
    confirm(state,events,state.pendingMapRoll.via,random,admitChoice);
    return finish({...state,events:Object.freeze(events)});
  }
  if(state.phase==="map"&&pointer&&targets.has(pointer.target)){
    const {kind,target}=pointer;
    if(kind==="mouse"){
      emit(events,{type:"menu-focus",via:kind,target,soundId:223});
    }else if(kind==="click"||kind==="touch"){
      if(target==="center")confirm(state,events,kind,random,admitChoice);
      else navigate(state,target,events,kind);
    }
  }
  if(state.phase==="map"&&!state.pendingMapRoll&&animation){
    for(const action of actions){
      const pressed=Boolean(inputs[0]?.[action]),edge=pressed&&!state.latch[action];
      state.latch[action]=pressed;
      if(!edge)continue;
      if(action==="confirm")confirm(state,events,"keyboard",random,admitChoice);
      else navigate(state,action,events,"keyboard");
    }
  }
  return finish({...state,events:Object.freeze(events)});
}
