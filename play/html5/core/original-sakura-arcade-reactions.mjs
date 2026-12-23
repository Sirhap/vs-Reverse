// Source poses only: the fight controller, not this reader, determines stun, landing,
// death, and when a fighter is actually entitled to the victory/defeat sequence.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const origin=new URL("../assets/sakura-arcade-reactions/",import.meta.url),live=new WeakSet();
export const SAKURA_ARCADE_REACTIONS_PIN="bb1bdb46daa5f81d206c688444e046e72a98dc53b6bae7b1640d3e77614c3ac8";
export const isOriginalSakuraArcadeReactions=p=>live.has(p);
export async function loadOriginalSakuraArcadeReactions({signal}={}){
  let atlas;
  try{
    async function read(name,mime,len,pin){
      const b=await readWinnerAssetBytes(new URL(name,origin),mime,len,{signal});
      if(await winnerDigest(b)!==pin)throw Error("Reaction mismatch");return b;
    }
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",32768,SAKURA_ARCADE_REACTIONS_PIN)));
    if(m.actor!==629||m.rows.length!==93||m.nested[945]!==10||m.nested[1119]!==4||m.voice!==null)throw Error("Wrong reaction series");
    const raw=await read(m.atlas.file,"image/png",m.atlas.bytes,m.atlas.sha256);
    atlas=await createImageBitmap(new Blob([raw],{type:"image/png"}));if(atlas.width!==m.atlas.width||atlas.height!==m.atlas.height)throw Error("Invalid atlas");
    const rows=new Map(m.rows.map(r=>[r[0]+":"+r[1],r])),sounds={};
    for(const [f,a] of Object.entries(m.audio)){
      const raw=await read(a.file,"audio/wav",a.bytes,a.sha256);
      const ac=new OfflineAudioContext(a.channels,1,a.rate),src=await ac.decodeAudioData(raw.buffer);
      if(src.length!==a.frames||src.sampleRate!==a.rate||src.numberOfChannels!==a.channels)throw Error("Reaction cue mismatch");
      if(!a.level){sounds[f]=src;continue;}
      // Both authored envelopes contain exactly one point at position 0. Expand
      // mono to its original left/right levels and honor the original out-point.
      const n=a.outPoint44===null?src.length:a.outPoint44*a.rate/44100,stereo=ac.createBuffer(2,n,a.rate);
      for(let j=0;j<2;j++){const out=stereo.getChannelData(j),input=src.getChannelData(0),gain=a.level[j]/32768;
        for(let i=0;i<n;i++)out[i]=input[i]*gain;}
      sounds[f]=stereo;
    }
    const p=(f,c=0)=>({frame:f,child:c}),idle=a=>p(1,(a+2)%16+1);
    const pose=(action,age)=>{
      if(!live.has(pack)||!Number.isSafeInteger(age)||age<0)return null;
      switch(action){
        case "hit":return p(932+Math.min(age,7));
        case "fly":return p(945,(age+1)%10+1);
        case "fall":return age<9?p(952+age):null;
        case "bounce":return p(961);
        case "down":return p(968);
        case "rise":return age<6?p(976+age):idle(age-6);
        case "getup":return age<11?p(992+age):idle(age-11);
        case "win":return age<22?p(1097+age):p(1119,(age-22+1)%4+1);
        case "lose":return p(1127+Math.min(age,20));
        default:return null;
      }
    };
    const pack=Object.freeze({pose,sound:f=>live.has(pack)&&Number.isInteger(f)?sounds[f]??null:null,
      body({frame,child=0,x,y,facing=1}={}){
        if(!live.has(pack)||!Number.isInteger(frame)||frame<932||frame>939||child!==0||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return null;
        const [l,t,w,h]=m.body;return {x:x+(facing===1?l:-l-w),y:y+t,width:w,height:h};
      },
      draw(ctx,{frame,child=0,x,y,facing=1}={}){
        if(!live.has(pack)||![frame,child].every(Number.isInteger)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;
        const row=rows.get(frame+":"+child);if(!row)return false;
        const [,,id,dx,dy,sx]=row,r=m.cells[id].src;
        ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.translate(dx,dy);ctx.scale(sx,m.outer[3]/65536);
          ctx.drawImage(atlas,...r,0,0,r[2],r[3]);}finally{ctx.restore();}return true;
      },dispose(){if(live.delete(pack))atlas.close();}});
    if(signal?.aborted)throw Error("aborted");live.add(pack);return pack;
  }catch{atlas?.close();return null;}
}
