// SelectIndexUI / SelectIndexUIGroup, Mode12. The unavailable original loading
// arrow sprites and #85 index art are not reconstructed. Panel positions,
// selected order and input are source-derived; ready means order+resources,
// not a built battle.
import {isOriginalTeamSelectionPlan} from "./stock-team-selection.mjs";
import {isStockTeamLoadingReceipt,isStockTeamLoadingSnapshot} from "./stock-team-loading.mjs";
const freeze=Object.freeze,owned=new WeakSet(),directions=["up","down","confirm"];
const latch=inputs=>Object.fromEntries(directions.map(k=>[k,Boolean(inputs?.[k])]));
function finish(state,events=[]){
 const out=freeze({...state,groups:freeze(state.groups.map(group=>freeze({...group,
  items:freeze(group.items.map(freeze)),latch:freeze(group.latch)}))),events:freeze(events.map(freeze))});
 owned.add(out);return out;
}
const rank=item=>item.index??10;
const loaded=(loading,plan)=>isStockTeamLoadingSnapshot(loading,plan)&&loading.resourcesReady&&loading.receipts.length===plan.jobs.length&&
 loading.receipts.every(r=>isStockTeamLoadingReceipt(r,plan));
export const isStockTeamOrderReady=(state,plan,loading)=>owned.has(state)&&state.plan===plan&&state.orderSelected&&state.readyAt!==null&&loaded(loading,plan)&&state.loadingReceipts?.length===loading.receipts.length&&state.loadingReceipts.every((receipt,i)=>receipt===loading.receipts[i]);
const clamp=x=>Math.max(0,Math.min(1,x));
export function stockTeamOrderItemY(item,now){
 const progress=1-(1-clamp((now-item.moveAt)/200))**2;
 return item.fromY+(item.trueY-item.fromY)*progress;
}
export function createStockTeamOrder(plan,{now=0,inputs={}}={}){
 if(!isOriginalTeamSelectionPlan(plan)||!Number.isFinite(now))throw TypeError("Original Mode12 plan required");
 return finish({plan,lastNow:now,activeSeat:1,order:null,finishedAt:null,callbackAt:null,readyAt:null,loadingReceipts:null,orderSelected:false,battleReady:false,
  groups:plan.fighters.map((team,i)=>({seat:i+1,focus:0,finished:false,latch:latch(inputs),
   items:team.map((id,index)=>({id,index:null,trueY:index*100,fromY:index*100,moveAt:now}))}))});
}
function selectIndex(g,index,direction=0){
 for(let tries=0;tries<g.items.length;tries++){
  index=(index+g.items.length)%g.items.length;
  if(g.items[index].index===null){g.focus=index;return true;}
  if(!direction)return false;
  index+=direction;
 }
 return false;
}
function arrange(g,now){
 g.items=g.items.map(item=>({...item,fromY:stockTeamOrderItemY(item,now)})).sort((a,b)=>rank(a)-rank(b))
  .map((item,i)=>({...item,trueY:100*i,moveAt:now}));
}
function select(s,g,now,inputs,events){
 const item=g.items[g.focus];if(!item||item.index!==null)return;
 const next=1+g.items.filter(i=>i.index!==null).length;
 item.index=next;events.push({type:"team-order-confirm",seat:g.seat,id:item.id,index:next,soundId:224});
 if(next===2){
  const last=g.items.find(i=>i.index===null);last.index=3;
  arrange(g,now);g.finished=true;g.focus=null;
  events.push({type:"team-order-finish-seat",seat:g.seat,order:freeze(g.items.map(i=>i.id)),automaticLast:last.id});
  if(g.seat===1){s.activeSeat=2;s.groups[1].latch=latch(inputs);events.push({type:"team-order-turn",seat:2,inputSeat:1});}
  else{s.activeSeat=null;s.orderSelected=true;s.finishedAt=now;s.callbackAt=now+1000;s.order=freeze(s.groups.map(group=>freeze(group.items.map(i=>i.id))));}
 }else{arrange(g,now);selectIndex(g,1,1);}
}
export function updateStockTeamOrder(previous,{now,animation=false,inputs={},pointer,loading}={}){
 if(!owned.has(previous)||!Number.isFinite(now)||now<previous.lastNow)throw TypeError("Owned team order and monotonic clock required");
 const s={...previous,lastNow:now,groups:previous.groups.map(g=>({...g,latch:{...g.latch},items:g.items.map(i=>({...i}))}))},events=[];
 const g=s.activeSeat===null?null:s.groups[s.activeSeat-1];
 if(g&&loading?.phase!=="failed"){
  if(pointer?.seat===g.seat){
   const index=g.items.findIndex(i=>i.id===pointer.id);
   if(index>=0&&selectIndex(g,index)){
    if(pointer.kind==="mouse")events.push({type:"team-order-focus",seat:g.seat,id:pointer.id,soundId:223});
    else if(pointer.kind==="click"||pointer.kind==="touch")select(s,g,now,inputs,events);
   }
  }
  if(animation&&!g.finished){
   for(const direction of directions){
    const held=Boolean(inputs[direction]),edge=held&&!g.latch[direction];g.latch[direction]=held;
    if(!edge)continue;
    if(direction==="confirm")select(s,g,now,inputs,events);
    else{
     const d=direction==="up"?-1:1;
     if(selectIndex(g,g.focus+d,d))events.push({type:"team-order-focus",seat:g.seat,id:g.items[g.focus].id,soundId:223});
    }
   }
  }
 }
 // Source finish() is called by both loadFin and the delayed SelectIndexUI callback.
 // If loading completes after both groups finish it can win before the 1s callback;
 // if loading was already done, wait that full callback interval.
 const loadReady=loaded(loading,s.plan);
 const loadAt=loadReady?loading.events.find(e=>e.type==="team-loading-ready")?.at:null;
 if(s.order&&s.readyAt===null&&loadReady&&(loadAt>=s.finishedAt||now>=s.callbackAt)){
  s.readyAt=now;s.loadingReceipts=freeze([...loading.receipts]);events.push({type:"team-order-resource-boundary",order:s.order,loadAt,orderAt:s.finishedAt,callbackAt:s.callbackAt});
 }
 return finish(s,events);
}
