// Verified SINGLE Sakura encounter art. Produces no battle, result, damage or CPU decision.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockSakuraBase} from "./original-stock-sakura-base.mjs";
import {loadOriginalStockSakuraJ1} from "./original-stock-sakura-j1.mjs";
const live=new WeakSet(),origin=new URL("../assets/sakura-arcade-actor/",import.meta.url);
export const SAKURA_ARCADE_ACTOR_PIN="b9d582026cbf1664e098c55464852ba98e586c0647113b6b2cbfcce765ba50c0";
export const isOriginalSakuraArcadeActor=p=>live.has(p);
export async function loadOriginalSakuraArcadeActor({signal,includeReactions=false}={}){
  const pics={};let base,j1,reactions=null;
  try{
    const read=async(name,type,bytes,pin)=>{
      const raw=await readWinnerAssetBytes(new URL(name,origin),type,bytes,{signal});if(await winnerDigest(raw)!==pin)throw Error("Sakura encounter mismatch");return raw;
    };
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",65536,SAKURA_ARCADE_ACTOR_PIN)));
    if(m.source!=="8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099"||m.actor!==629||m.rows.length!==61)throw Error("Wrong form");
    for(const [key,a] of Object.entries({...m.faces,atlas:m.atlas})){
      const raw=await read(a.file,"image/png",a.bytes,a.sha256);
      const b=pics[key]=await createImageBitmap(new Blob([raw],{type:"image/png"}));
      if(b.width!==a.width||b.height!==a.height)throw Error("Invalid Sakura bitmap");
    }
    const sounds={};for(const [key,a] of Object.entries(m.audio)){
      const raw=await read(a.file,"audio/wav",a.bytes,a.sha256);
      const b=await new OfflineAudioContext(a.channels,1,a.rate).decodeAudioData(raw.buffer);
      if(b.numberOfChannels!==a.channels||b.sampleRate!==a.rate||b.length!==a.frames)throw Error("Invalid Sakura voice");
      sounds[key]=b;
    }
    [base,j1]=await Promise.all([loadOriginalStockSakuraBase({signal}),loadOriginalStockSakuraJ1({signal})]);
    if(includeReactions)reactions=await (await import("./original-sakura-arcade-reactions.mjs")).loadOriginalSakuraArcadeReactions({signal});
    if(!base||!j1||(includeReactions&&!reactions)||signal?.aborted)throw Error("Missing Sakura movement or attack");
    const faces=Object.freeze(Object.fromEntries(Object.keys(m.faces).map(key=>[key,pics[key]])));
    const pack=Object.freeze({id:"sakura",faces,base,j1,reactions,intro:Object.freeze({start:1017,idleCallback:1078,soundFrame:1022}),
      introPose(age){
        if(!live.has(pack)||!Number.isSafeInteger(age)||age<0)return null;
        return age<61?{frame:1017+age,child:0}:{frame:1,child:(age-61+2)%16+1};
      },
      sound:frame=>live.has(pack)&&Number.isInteger(frame)?sounds[frame]??reactions?.sound(frame)??j1.swing(frame):null,
      draw(ctx,args){
        const {frame,child=0,x,y,facing=1}=args??{};
        if(!live.has(pack)||!Number.isInteger(frame)||!Number.isInteger(child)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;
        if(reactions&&((frame>=932&&frame<=1002)||(frame>=1097&&frame<=1147)))return reactions.draw(ctx,args);
        if(frame<1017||frame>=1078)return frame>=158&&frame<=172&&child===0?j1.draw(ctx,{frame,x,y,facing}):base.draw(ctx,{frame,child,x,y,facing});
        if(child!==0)return false;
        const [,,sid,dx,dy,flip]=m.rows[frame-1017],r=m.cells[sid].src;
        ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.translate(dx,dy);ctx.scale(flip,m.outer[3]/65536);
          ctx.drawImage(pics.atlas,...r,0,0,r[2],r[3]);}finally{ctx.restore();}return true;
      },dispose(){if(!live.delete(pack))return;for(const b of Object.values(pics))b.close();base.dispose();j1.dispose();reactions?.dispose();}});
    live.add(pack);return pack;
  }catch{for(const b of Object.values(pics))b.close();base?.dispose();j1?.dispose();reactions?.dispose();return null;}
}
