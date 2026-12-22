// SelectFighterStage/GameInputer classic Modes 21, 22 and 40. The verified character
// grid is the input; no roster IDs are guessed and assist is a separate stage.
const directions = Object.freeze(["up","down","left","right","confirm"]);
const latch = () => Object.fromEntries(directions.map(k=>[k,false]));
const pos = (column,row) => row*10+column;
const wrap = (n,size) => (n+size)%size;
const sequential=mode=>mode===22||mode===40;

export function createStockCharacterSelect(grid,{now=0,random=Math.random,latches=[latch(),latch()],mode=21}={}) {
  if(grid?.schema!=="bvn33-select-grid/v1"||grid.mode!==21||grid.slots.length!==70||
      grid.defaultSlots[0]!==0||grid.defaultSlots[1]!==9)throw new TypeError("Verified mode21 grid required");
  if(![21,22,40].includes(mode))throw new TypeError("Unsupported original selector mode");
  return {grid,mode,entered:now,opened:false,phase:"enter",selected:null,closeStart:null,events:[],
    tiles:grid.slots.filter(s=>s.id).map(s=>({slot:pos(s.column,s.row),delay:random()*200,exitDelay:null})),
    seats:grid.defaultSlots.map((slot,ix)=>({slot,latch:{...latches[ix]},confirmFrame:null,lockedId:null,hidden:sequential(mode)&&ix===1}))};
}
function horizontal(grid,slot,direction){
  const row=(slot/10)|0,c=slot%10;
  for(let step=1;step<=10;step++){
    const next=pos(wrap(c+step*direction,10),row);
    if(grid.slots[next]?.id)return next;
  }
  return slot;
}
function vertical(grid,slot,direction){
  const row=(slot/10)|0,c=slot%10;
  for(let leap=1;leap<=7;leap++){
    const r=wrap(row+leap*direction,7);
    for(let d=0;d<10;d++){
      for(const col of d===0?[c]:[c+d,c-d]){
        if(col>=0&&col<10&&grid.slots[pos(col,r)]?.id)return pos(col,r);
      }
    }
  }
  return slot;
}
function move(s,k,seat,events){
  const who=s.seats[seat], before=who.slot;
  who.slot=k==="left"||k==="right"?horizontal(s.grid,before,k==="left"?-1:1):
    vertical(s.grid,before,k==="up"?-1:1);
  events.push(Object.freeze({type:"menu-focus",soundId:223,seat:seat+1,slot:who.slot}));
}
function confirm(s,seat,events,admitChoice){
  const who=s.seats[seat], tile=s.grid.slots[who.slot];
  if(!tile?.id)return;
  if(admitChoice&&admitChoice({seat:seat+1,id:tile.id})!==true){
    events.push(Object.freeze({type:"selection-boundary",seat:seat+1,id:tile.id}));
    return;
  }
  if(tile.random)return;
  who.confirmFrame=5;
  who.lockedId=tile.id;
  events.push(Object.freeze({type:"menu-confirm",soundId:224,seat:seat+1,id:tile.id,frame:5}));
}

export function updateStockCharacterSelect(previous,{now,animation=false,inputs=[],pointer,random=Math.random,admitChoice}={}){
  const s={...previous,seats:previous.seats.map(p=>({...p,latch:{...p.latch}}))};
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
      who.hidden=true;
      events.push(Object.freeze({type:"select-fighter-step",seat:seat+1,frame:13,fighters:Object.freeze([who.lockedId,null,null])}));
      if(sequential(s.mode)&&seat===0){
        // playerSeltBack calls nextStep, then destory removes both old nodes.
        // The P2 selector and group are created on the same live grid.
        const cpu=s.seats[1];
        cpu.hidden=false;cpu.panelEpoch=now;
        cpu.latch=Object.fromEntries(directions.map(d=>[d,Boolean(inputs[0]?.[d])]));
        events.push(Object.freeze({type:s.mode===40?"training-select-turn":"cpu-select-turn",seat:2,inputSeat:1,slot:cpu.slot,
          ...(s.mode===40?{mode:40}:{})}));
      }
      if(s.phase==="fighter"&&s.seats.every(p=>p.confirmFrame!==null)){
        s.phase="close";s.closeStart=now;
        s.tiles=s.tiles.map(t=>({...t,exitDelay:random()*100}));
      }
    }
  }
  if(s.phase==="fighter"){
    const activeSeat=s.seats.findIndex(p=>!p.hidden&&p.confirmFrame===null);
    if(activeSeat>=0&&pointer){
      const who=s.seats[activeSeat], tile=s.grid.slots[pointer.slot];
      if(tile?.id){
        if(pointer.kind==="click"||(pointer.kind==="touch"&&pointer.slot===who.slot)){
          if(admitChoice&&pointer.kind==="click")who.slot=pointer.slot;
          confirm(s,activeSeat,events,admitChoice);
        }else if(pointer.slot!==who.slot){
          who.slot=pointer.slot;
          events.push(Object.freeze({type:"menu-focus",soundId:223,seat:activeSeat+1,slot:who.slot}));
        }
      }
    }
    if(animation) for(const [seat,who] of s.seats.entries()){
      if(who.hidden||who.confirmFrame!==null)continue;
      for(const d of directions){
        const pressed=Boolean(inputs[sequential(s.mode)?0:seat]?.[d]);
        const edge=pressed&&!who.latch[d];
        who.latch[d]=pressed;
        if(!edge)continue;
        if(d==="confirm")confirm(s,seat,events,admitChoice);
        else move(s,d,seat,events);
      }
    }
  }
  if(s.phase==="close"&&now-s.closeStart>=300){
    s.phase="assist-pending";
    s.selected=Object.freeze(s.seats.map(p=>p.lockedId));
    events.push(Object.freeze({type:"init-assist",fighters:s.selected,...(s.mode===40?{mode:40}:{})}));
  }
  return {...s,events:Object.freeze(events)};
}
