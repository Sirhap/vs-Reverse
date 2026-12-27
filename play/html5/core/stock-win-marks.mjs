import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {isRoundCandidate} from "./stock-arcade-round-candidate.mjs";
// BVN 3.3 fight-ui #123/#124; WinUI.as and FightBar.as.
// This timeline is a child on the 60 Hz stage, not the 30 Hz actor/UI track.
const slots=Object.freeze([Object.freeze([337,307]),Object.freeze([439,469])]);
const starts=Object.freeze({ichigo:10,naruto:30});
const freeze=Object.freeze;
export const createStockWinMarks=()=>freeze([]);
export function stepStockWinMarks(state,{events=[],p1,p2,candidateEntry,mode22Entry}={}){
  let next=state.map(m=>m.frame<m.start+10?freeze({...m,frame:m.frame+1}):m);
  if(events.some(e=>e.type==="return-select"))return createStockWinMarks();
  for(const e of events){
    if(e.type!=="show-win-marks"||![1,2].includes(e.seat)||![1,2].includes(e.wins))continue;
    const id=(e.seat===1?p1:p2)?.id;
    const start=Object.hasOwn(starts,id)?starts[id]:e.seat===1&&id==="sasuke"&&isOriginalMode22SasukePlayerEntry(mode22Entry)?30:e.seat===2&&isRoundCandidate(candidateEntry,id)?30:null;
    if(start===null||next.some(m=>m.seat===e.seat&&m.win===e.wins))continue;
    next.push(freeze({seat:e.seat,win:e.wins,start,frame:start,x:slots[e.seat-1][e.wins-1]-3.5,y:71.9}));
  }
  return freeze(next);
}
