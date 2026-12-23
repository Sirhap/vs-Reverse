// First-form actor art and original ground #386 + #18. No airborne or alternative fighter data.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalGroundDashClip} from "./stock-ground-dash-fx.mjs";
const pins={sakura:"b3bbe6e0416494e8ab547dceee33eb4aac97545bdda44b74ac4c968fd4dd4028",sasuke:"0cd019f60da62111edf8ff2d10fd5fe3dd6a504ebd558a038a43f6a6cfffdf42"},owned=new WeakSet();
export const isOriginalArcadeCandidateDash=(s,id)=>owned.has(s)&&(id===undefined||s.id===id);
export async function loadOriginalArcadeCandidateDash({id,signal}={}){
 if(!Object.hasOwn(pins,id)||signal?.aborted)return null;
 const base=new URL("../assets/candidate-dash/"+id+"/",import.meta.url),ims={};let clip;
 const drop=()=>{for(const im of Object.values(ims))im.close();clip?.dispose();};
 async function read(n,mime,pin){const b=await readWinnerAssetBytes(new URL(n,base),mime,30000,{signal});if(await winnerDigest(b)!==pin)throw Error("Dash digest mismatch");return b;}
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",pins[id])));
  if(m.id!==id||m.schema!=="bvn33-ground-dash/1"||m.frames.length!==15)throw Error("Invalid fighter");
  for(const k of ["dash","shadow"]){const n=k+".png",b=await read(n,"image/png",m.files[n]);const im=ims[k]=await createImageBitmap(new Blob([b],{type:"image/png"}));if(im.width!==m.width||im.height!==m.height)throw Error("Invalid cell bank");}
  clip=await loadOriginalGroundDashClip({signal});if(!clip||signal?.aborted)throw Error("Missing original ground cue");
  const pack=Object.freeze({id,first:m.first,launch:m.launch,brake:m.brake,idle:m.idle,offset:Object.freeze(m.offset),audio:clip.audio[18],dust:age=>owned.has(pack)&&clip.read(age),
   body({frame,x,y,facing}){if(!owned.has(pack)||frame<m.first||frame>=m.idle)return null;const [l,t,width,height]=m.body;return {x:x+(facing===1?l:-l-width),y:y+t,width,height};},
   draw(ctx,{frame,x,y,facing},shadow=false){const cell=m.cells[m.frames[frame-m.first]];if(!owned.has(pack)||!cell)return false;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(ims[shadow?"shadow":"dash"],...cell.src,...cell.dest);}finally{ctx.restore();}return true;},
   dispose(){if(owned.delete(pack))drop();}});owned.add(pack);return pack;
 }catch{drop();return null;}
}
