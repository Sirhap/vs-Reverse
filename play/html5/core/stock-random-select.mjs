// SelectFighterStage.checkRandom / renderRandom, KyoRandom and GameLogic.
// slot order here is the signed grid, not a claim to reproduce AVM2 Object
// enumeration or a Flash random seed. Every eligible unique ID is equiprobable.
export function randomGridPool(grid,slot,{selectedFighters=[]}={}){
  const tile=grid.slots[slot],pool=[],seen=new Set();
  if(!tile?.random)return Object.freeze(pool);
  const own=grid.schema==="bvn33-select-grid/v1"?new Set(selectedFighters):null;
  for(const [i,t] of grid.slots.entries()){
    if(!t.id||t.random||seen.has(t.id)||own?.has(t.id)||(tile.comicType!==-1&&t.comicType!==tile.comicType))continue;
    seen.add(t.id);pool.push(i);
  }
  return Object.freeze(pool);
}
function draw(p,random){
  if(!p.pool.length)return {...p,slot:null};
  const x=random();
  if(!Number.isFinite(x)||x<0||x>=1)return {...p,slot:null};
  return {...p,slot:p.pool[Math.floor(x*p.pool.length)],skip:true,draws:p.draws+1};
}
export function focusStockGridSlot(state,who,slot,random){
  who.slot=slot;
  if(!state.enableStockRandom)return;
  who.randomPick=state.grid.slots[slot]?.random?draw({pool:randomGridPool(state.grid,slot,{selectedFighters:who.teamPicks?.map(x=>x.id)??[]}),slot:null,skip:false,draws:0},random):null;
}
export function tickStockGridCandidate(who,random){
  const p=who.randomPick;
  if(p&&!who.hidden&&who.confirmFrame===null)who.randomPick=p.skip?{...p,skip:false}:draw(p,random);
}
export function currentStockGridCandidate(grid,seat){
  const tile=grid.slots[seat.slot];
  if(!tile?.random)return tile;
  return Number.isInteger(seat.randomPick?.slot)?grid.slots[seat.randomPick.slot]:null;
}

// Admission is examined only AFTER the honest full-pool draw. A rejected
// candidate is never exchanged for one with a ready combat pack.
export function confirmStockGridCandidate(state,seatIndex,admitChoice,events){
  const who=state.seats[seatIndex],tile=state.grid.slots[who.slot],seat=seatIndex+1;
  if(!tile?.id)return;
  const actual=state.enableStockRandom?currentStockGridCandidate(state.grid,who):tile;
  if(!actual||who.teamPicks?.some(p=>p.id===actual.id))return;
  const id=actual.id,origin=who.randomPick?{randomTile:tile.id}:{};
  if(admitChoice&&admitChoice({seat,id})!==true){
    if(who.randomPick)origin.poolHasSupported=who.randomPick.pool.some(n=>admitChoice({seat,id:state.grid.slots[n].id})===true);
    events.push(Object.freeze({type:"selection-boundary",seat,id,...origin}));return;
  }
  if(actual.random)return;
  who.confirmFrame=5;who.lockedId=id;
  if(state.mode===12&&who.teamPicks){
    who.teamPicks=[...who.teamPicks,Object.freeze({id,slot:state.grid.slots.indexOf(actual),at:state.lastNow})];
    if(who.teamPicks.length<3)who.panelEpoch=state.lastNow;
    if(who.randomPick){who.randomPick={...who.randomPick,pool:Object.freeze(who.randomPick.pool.filter(n=>state.grid.slots[n].id!==id))};}
  }
  events.push(Object.freeze({type:"menu-confirm",soundId:224,seat,id,frame:5,...origin}));
}
