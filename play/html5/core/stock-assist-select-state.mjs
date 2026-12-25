import {freezeStockTeamPair} from "./stock-map-select-state.mjs";
import {focusStockGridSlot,tickStockGridCandidate,confirmStockGridCandidate} from "./stock-random-select.mjs";
// Modes 21, 22 and 40, SelectFighterStage.initAssist and nextStep case 3. This ends at
// initMap; it does not create a map selector or enable any assists in combat.
const actions=Object.freeze(["up","down","left","right","confirm"]);
const columns=10,rows=6;
const wrap=(n,size)=>(n+size)%size;
const slotAt=(x,y)=>y*columns+x;
const makeLatch=prior=>Object.fromEntries(actions.map(k=>[k,prior?.[k]===true]));
const emit=(events,event)=>events.push(Object.freeze(event));
const sequential=mode=>mode===12||mode===22||mode===40;

export function createStockAssistSelect(grid,{now=0,random=Math.random,latches=[],fighters,mode=21,enableStockRandom=false}={}){
  if(grid?.schema!=="bvn33-assist-grid/v1"||grid.mode!==21||grid.columns!==columns||grid.rows!==rows||
    grid.slots?.length!==columns*rows||grid.defaultSlots?.length!==2||grid.defaultSlots[0]!==0||
    grid.defaultSlots[1]!==9||grid.slots[0]?.id!=="kon"||grid.slots[9]?.id!=="garra"){
    throw new TypeError("Verified mode21 assist grid required");
  }
  if(mode===12)fighters=freezeStockTeamPair(fighters);
  else if(!Array.isArray(fighters)||fighters.length!==(mode===20?1:2)||fighters.some(id=>typeof id!=="string"||!id)){
    throw new TypeError("Original player selections required");
  }
  if(![12,20,21,22,40].includes(mode))throw new TypeError("Unsupported original assist mode");
  return {
    grid,mode,enableStockRandom,entered:now,opened:false,phase:"enter",fighters:Object.freeze([...fighters]),selected:null,closeStart:null,events:[],
    tiles:grid.slots.flatMap((tile,slot)=>tile.id?[{slot,delay:random()*200,exitDelay:null}]:[]),
    seats:grid.defaultSlots.map((slot,seat)=>({slot,latch:makeLatch(latches[seat]),confirmFrame:null,lockedId:null,hidden:(mode===20||sequential(mode))&&seat===1})),
  };
}

function nextSlot(grid,slot,action){
  const x=slot%columns,y=Math.floor(slot/columns);
  if(action==="left"||action==="right"){
    const d=action==="left"?-1:1;
    for(let i=1;i<=columns;i++){
      const candidate=slotAt(wrap(x+d*i,columns),y);
      if(grid.slots[candidate]?.id)return candidate;
    }
    return slot;
  }
  const d=action==="up"?-1:1;
  for(let r=wrap(y+d,rows);r>=0&&r<rows;r+=d){
    for(let i=0;i<columns;i++){
      for(const c of i===0?[x]:[x+i,x-i]){
        if(c>=0&&c<columns&&grid.slots[slotAt(c,r)]?.id)return slotAt(c,r);
      }
    }
  }
  return slot;
}



function focus(board,who,slot,seat,events,random){
  focusStockGridSlot(board,who,slot,random);
  emit(events,{type:"menu-focus",soundId:223,seat:seat+1,slot});
}

export function updateStockAssistSelect(previous,{now,animation=false,inputs=[],pointer,random=Math.random,admitChoice}={}){
  const board={...previous,seats:previous.seats.map(who=>({...who,latch:{...who.latch}}))};
  const events=[];
  if(!board.opened&&now-board.entered>=500){
    board.opened=true;
    board.phase="assist";
    emit(events,{type:"assist-input-ready",mode:board.mode});
  }
  if(animation&&(board.phase==="assist"||board.phase==="close")){
    for(const [seat,who] of board.seats.entries()){
      if(who.confirmFrame===null||who.hidden||++who.confirmFrame<13)continue;
      who.hidden=true;
      // Source event's historical name is unchanged; assist payload has 1 value.
      emit(events,{type:"select-fighter-step",seat:seat+1,frame:13,fighters:Object.freeze([who.lockedId])});
      if(board.mode===20){
        // Source nextStep case 3 calls startAcradeGame immediately: no second seat, tile collapse or map.
        board.phase="arcade-pending";board.selected=Object.freeze([who.lockedId]);
        emit(events,{type:"init-arcade",mode:20,fighters:board.fighters,assists:board.selected});continue;
      }
      if(sequential(board.mode)&&seat===0){
        const cpu=board.seats[1];
        cpu.hidden=false;cpu.panelEpoch=now;
        cpu.latch=makeLatch(inputs[0]);
        emit(events,{type:board.mode===40?"training-assist-turn":"cpu-assist-turn",seat:2,inputSeat:1,slot:cpu.slot,
          ...(board.mode===40?{mode:40}:{})});
      }
      if(board.phase==="assist"&&board.seats.every(p=>p.confirmFrame!==null)){
        board.phase="close";
        board.closeStart=now;
        board.tiles=board.tiles.map(tile=>({...tile,exitDelay:random()*100}));
      }
    }
  }
  if(board.phase==="assist"){
    const seat=board.seats.findIndex(who=>!who.hidden&&who.confirmFrame===null);
    if(seat!==-1&&pointer&&board.grid.slots[pointer.slot]?.id){
      const who=board.seats[seat];
      if(pointer.kind==="click"||(pointer.kind==="touch"&&pointer.slot===who.slot)){
        if(admitChoice&&pointer.kind==="click"&&who.slot!==pointer.slot)focusStockGridSlot(board,who,pointer.slot,random);
        confirmStockGridCandidate(board,seat,admitChoice,events);
      }else if(pointer.slot!==who.slot){
        focus(board,who,pointer.slot,seat,events,random);
      }
    }
    if(animation){
      for(const [seat,who] of board.seats.entries()){
        if(who.hidden||who.confirmFrame!==null)continue;
        tickStockGridCandidate(who,random);
        for(const action of actions){
          const pressed=Boolean(inputs[sequential(board.mode)?0:seat]?.[action]),edge=pressed&&!who.latch[action];
          who.latch[action]=pressed;
          if(!edge)continue;
          if(action==="confirm")confirmStockGridCandidate(board,seat,admitChoice,events);
          else focus(board,who,nextSlot(board.grid,who.slot,action),seat,events,random);
        }
      }
    }
  }
  if(board.phase==="close"&&now-board.closeStart>=300){
    board.phase="map-pending";
    board.selected=Object.freeze(board.seats.map(who=>who.lockedId));
    emit(events,{type:"init-map",fighters:board.fighters,assists:board.selected,...(board.mode===40?{mode:40}:{})});
  }
  return {...board,events:Object.freeze(events)};
}
