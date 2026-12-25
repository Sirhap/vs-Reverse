import {focusStockGridSlot,tickStockGridCandidate,confirmStockGridCandidate} from "./stock-random-select.mjs";
// SelectFighterStage/GameInputer classic Modes 21, 22 and 40. The verified character
// grid is the input; no roster IDs are guessed and assist is a separate stage.
const directions = Object.freeze(["up","down","left","right","confirm"]);
const latch = () => Object.fromEntries(directions.map(k=>[k,false]));
const pos = (column,row) => row*10+column;
const wrap = (n,size) => (n+size)%size;
const sequential=mode=>mode===12||mode===22||mode===40;

export function createStockCharacterSelect(grid,{now=0,random=Math.random,latches=[latch(),latch()],mode=21,enableStockRandom=false}={}) {
  if(grid?.schema!=="bvn33-select-grid/v1"||grid.mode!==21||grid.slots.length!==70||
      grid.defaultSlots[0]!==0||grid.defaultSlots[1]!==9)throw new TypeError("Verified mode21 grid required");
  if(![12,20,21,22,40].includes(mode))throw new TypeError("Unsupported original selector mode");
  return {grid,mode,enableStockRandom,entered:now,opened:false,phase:"enter",selected:null,closeStart:null,events:[],
    tiles:grid.slots.filter(s=>s.id).map(s=>({slot:pos(s.column,s.row),delay:random()*200,exitDelay:null})),
    seats:grid.defaultSlots.map((slot,ix)=>({slot,latch:{...latches[ix]},confirmFrame:null,lockedId:null,hidden:(mode===20||sequential(mode))&&ix===1,...(mode===12?{teamPicks:[]}: {})}))};
}
function horizontal(grid,slot,direction,eligible=t=>t?.id){
  const row=(slot/10)|0,c=slot%10;
  for(let step=1;step<=10;step++){
    const next=pos(wrap(c+step*direction,10),row);
    if(eligible(grid.slots[next]))return next;
  }
  return slot;
}
function vertical(grid,slot,direction,eligible=t=>t?.id){
  const row=(slot/10)|0,c=slot%10;
  for(let leap=1;leap<=7;leap++){
    const r=wrap(row+leap*direction,7);
    for(let d=0;d<10;d++){
      for(const col of d===0?[c]:[c+d,c-d]){
        if(col>=0&&col<10&&eligible(grid.slots[pos(col,r)]))return pos(col,r);
      }
    }
  }
  return slot;
}
const eligibleFor=who=>tile=>tile?.id&&!who.teamPicks?.some(p=>p.id===tile.id);
function move(s,k,seat,events,random){
  const who=s.seats[seat], before=who.slot;
  const next=k==="left"||k==="right"?horizontal(s.grid,before,k==="left"?-1:1,eligibleFor(who)):
    vertical(s.grid,before,k==="up"?-1:1,eligibleFor(who));
  focusStockGridSlot(s,who,next,random);
  events.push(Object.freeze({type:"menu-focus",soundId:223,seat:seat+1,slot:who.slot}));
}


export function updateStockCharacterSelect(previous,{now,animation=false,inputs=[],pointer,random=Math.random,admitChoice}={}){
  const s={...previous,...(previous.mode===12?{lastNow:now}:{}),seats:previous.seats.map(p=>({...p,latch:{...p.latch}}))};
  const events=[];
  if(!s.opened&&now-s.entered>=500){
    s.opened=true;s.phase="fighter";
    events.push(Object.freeze({type:"fighter-input-ready",mode:s.mode}));
  }
  // A selection counts as finished when select() starts F5. The first F13
  // callback that observes both seats committed starts the board collapse.
  // The other selector's own timeline still advances during that collapse.
  if(animation&&(s.phase==="fighter"||s.phase==="close")){
    for(const [seat,who] of s.seats.entries())if(who.confirmFrame!==null&&!who.hidden&&++who.confirmFrame>=13){
      if(s.mode===12&&who.teamPicks.length<3){
        who.confirmFrame=null;who.lockedId=null;
        who.latch=Object.fromEntries(directions.map(d=>[d,Boolean(inputs[0]?.[d])]));
        const next=s.grid.slots[who.slot]?.random?who.slot:horizontal(s.grid,who.slot,seat===0?1:-1,eligibleFor(who));
        focusStockGridSlot(s,who,next,random);
        events.push(Object.freeze({type:"team-member-confirmed",seat:seat+1,frame:13,fighters:Object.freeze(who.teamPicks.map(p=>p.id)),nextSlot:who.slot}));
        continue;
      }
      who.hidden=true;
      events.push(Object.freeze({type:"select-fighter-step",seat:seat+1,frame:13,fighters:Object.freeze(who.teamPicks?who.teamPicks.map(p=>p.id):[who.lockedId,null,null])}));
      if(sequential(s.mode)&&seat===0){
        // playerSeltBack calls nextStep, then destory removes both old nodes.
        // The P2 selector and group are created on the same live grid.
        const cpu=s.seats[1];
        cpu.hidden=false;cpu.panelEpoch=now;
        cpu.latch=Object.fromEntries(directions.map(d=>[d,Boolean(inputs[0]?.[d])]));
        events.push(Object.freeze({type:s.mode===40?"training-select-turn":"cpu-select-turn",seat:2,inputSeat:1,slot:cpu.slot,
          ...(s.mode===40?{mode:40}:{})}));
      }
      if(s.phase==="fighter"&&(s.mode===20||s.seats.every(p=>p.confirmFrame!==null))){
        s.phase="close";s.closeStart=now;
        s.tiles=s.tiles.map(t=>({...t,exitDelay:random()*100}));
      }
    }
  }
  if(s.phase==="fighter"){
    const activeSeat=s.seats.findIndex(p=>!p.hidden&&p.confirmFrame===null);
    if(activeSeat>=0&&pointer){
      const who=s.seats[activeSeat], tile=s.grid.slots[pointer.slot];
      if(eligibleFor(who)(tile)){
        if(pointer.kind==="click"||(pointer.kind==="touch"&&pointer.slot===who.slot)){
          if((admitChoice||s.mode===12)&&pointer.kind==="click"&&who.slot!==pointer.slot)focusStockGridSlot(s,who,pointer.slot,random);
          confirmStockGridCandidate(s,activeSeat,admitChoice,events);
        }else if(pointer.slot!==who.slot){
          focusStockGridSlot(s,who,pointer.slot,random);
          events.push(Object.freeze({type:"menu-focus",soundId:223,seat:activeSeat+1,slot:who.slot}));
        }
      }
    }
    if(animation) for(const [seat,who] of s.seats.entries()){
      if(who.hidden||who.confirmFrame!==null)continue;
      tickStockGridCandidate(who,random);
      for(const d of directions){
        const pressed=Boolean(inputs[sequential(s.mode)?0:seat]?.[d]);
        const edge=pressed&&!who.latch[d];
        who.latch[d]=pressed;
        if(!edge)continue;
        if(d==="confirm")confirmStockGridCandidate(s,seat,admitChoice,events);
        else move(s,d,seat,events,random);
      }
    }
  }
  if(s.phase==="close"&&now-s.closeStart>=300){
    s.phase="assist-pending";
    s.selected=Object.freeze((s.mode===20?s.seats.slice(0,1):s.seats).map(p=>p.teamPicks?Object.freeze(p.teamPicks.map(x=>x.id)):p.lockedId));
    events.push(Object.freeze({type:"init-assist",fighters:s.selected,...(s.mode===40?{mode:40}:{})}));
  }
  return {...s,events:Object.freeze(events)};
}
