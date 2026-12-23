// Reuse the original footstep provider and shared signed runtime assets.
import {loadOriginalStockFootsteps,getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
const valid=new WeakSet();
export const isOriginalStockWalkSounds=v=>valid.has(v);
export async function loadOriginalStockWalkSounds({signal}={}){
 const pack=await loadOriginalStockFootsteps({signal});if(!pack)return null;
 const buffers=getOriginalStockFootstepBuffers(pack);pack.dispose();
 if(signal?.aborted||!buffers)return null;
 const sound=Object.freeze(Object.fromEntries(buffers.map((b,i)=>["step"+(i+1),b])));valid.add(sound);return sound;
}
