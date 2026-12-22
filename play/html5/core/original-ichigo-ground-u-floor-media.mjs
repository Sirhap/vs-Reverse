// Borrow impact art/#6 from the current Garra handoff. Own only floor art and
// the three additional decoded cues; no KO card, KO voice set or KO state.
import {loadOriginalGroundKoLowFloorArt,loadOriginalNarutoHurtVoice} from "./original-ground-ko-fx.mjs";
import {loadOriginalStockGroundUNormalFloor,readOriginalStockGroundUNormalFloorFrame} from "./original-stock-ground-u-normal-floor.mjs";
import {loadOriginalStockNormalFloorAudio} from "./original-stock-normal-floor-audio.mjs";

import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";

const admitted=new WeakSet();
export const isVerifiedOriginalIchigoGroundUFloorMedia=pack=>admitted.has(pack);
export async function loadOriginalIchigoGroundUFloorMedia({signal,guard=false}={}){
  if(signal?.aborted)return null;
  const [normal,low,floors,hurt,heavy]=await Promise.all([
    loadOriginalStockGroundUNormalFloor({signal}),loadOriginalGroundKoLowFloorArt({signal}),
    loadOriginalStockNormalFloorAudio({signal}),loadOriginalNarutoHurtVoice({signal}),
    guard?loadOriginalHeavyGuard(signal):null,
  ]);
  const close=()=>{normal?.dispose();low?.image.close();heavy?.dispose();};
  if(signal?.aborted||!normal||!low||!floors||!hurt){close();return null;}
  const pack=Object.freeze({audio:Object.freeze({1:hurt,...floors.audio,...heavy?.audio}),
    ...(heavy?{readGuard:heavy.readGuard}:{}),
    readFloor(kind,age){
      if(!admitted.has(pack)||!Number.isSafeInteger(age)||age<0)return null;
      if(kind==="normal-floor")return readOriginalStockGroundUNormalFloorFrame(normal,age);
      if(kind!=="low-floor"||age>low.layout.frameCells.length)return null;
      const frame=Math.max(1,age),cell=low.layout.cells[low.layout.frameCells[frame-1]];
      return {symbol:261,frame,cell,image:low.image,blendMode:"normal"};
    },
    dispose(){if(admitted.delete(pack))close();},
  });
  admitted.add(pack);
  return pack;
}
