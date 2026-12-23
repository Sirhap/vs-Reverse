// Source display list for #227/#39. No battle outcome or routing authority.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-arcade-continue/",import.meta.url);
export const ARCADE_CONTINUE_PIN="9e6b9db3d6a1b9b1e9b9bd01096e00c37b27fefc634612a894b6c71a9fe2a74d";
const live=new WeakSet();
export const isOriginalArcadeContinue=pack=>live.has(pack);
export async function loadOriginalArcadeContinue({signal}={}){
  let image;
  try{
    const read=async(file,type,max,pin)=>{
      const b=await readWinnerAssetBytes(new URL(file,base),type,max,{signal});
      if(await winnerDigest(b)!==pin)throw Error("Continue data mismatch");
      return b;
    };
    const data=await read("manifest.json","application/json",64000,ARCADE_CONTINUE_PIN);
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(data));
    if(m.source!=="ea65d6483d9ec625313c61688631b0a178ae29aea95597af6c72fb112a2ab517"||
       m.symbol!==39||m.binary!==227||m.stops.join()!=="50,85,124,238")throw Error("Continue source");
    const png=await read(m.image.file,"image/png",m.image.bytes,m.image.sha256);
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==m.image.width||image.height!==m.image.height)throw Error("Continue image");
    const sounds=Object.fromEntries(await Promise.all(Object.entries(m.audio).map(async([key,a])=>{
      const b=await read(a.file,a.file.endsWith(".mp3")?"audio/mpeg":"audio/wav",a.bytes,a.sha256);
      const sound=await new OfflineAudioContext(a.channels,1,a.rate).decodeAudioData(b.buffer);
      if(sound.numberOfChannels!==a.channels||sound.sampleRate!==a.rate||sound.length!==a.frames)throw Error("Continue audio: "+key);
      return [key,sound];
    })));
    if(signal?.aborted)throw Error("aborted");
    function glyph(ctx,key,x,y){const r=m.cells[key];ctx.drawImage(image,...r,x,y,r[2],r[3]);}
    function drawScore(ctx,score){
      const chars=[..."SCORE "+score];
      const advance=c=>c===" "?10:m.cells["font"+c][2]-8;
      let x=-(chars.reduce((a,c)=>a+advance(c),8))/2;
      for(const c of chars){if(c!==" ")glyph(ctx,"font"+c,x,0);x+=advance(c);}
    }
    function buttons(frame){
      if(!live.has(pack)||![50,238].includes(frame))return [];
      return m.seq[frame].map(i=>m.rows[i]).filter(([,name])=>name?.startsWith("btn_")).map(([sid,name,sx,sy,tx,ty])=>{
        const [left,top,w,h]=m.reg[sid];return {name:name.slice(4),x:(tx/20+left*sx/65536),y:(ty/20+top*sy/65536),
          width:w*sx/65536,height:h*sy/65536,anchorX:tx/20,anchorY:ty/20};
      });
    }
    const pack=Object.freeze({buttons,
      sound:key=>live.has(pack)&&Object.hasOwn(sounds,key)?sounds[key]:null,
      paint(ctx,{frame,score,arrow=null,arrowFrame=1,drawLoser}){
        if(!live.has(pack)||!Number.isInteger(frame)||!Object.hasOwn(m.seq,frame)||!Number.isSafeInteger(score)||score<0||
          (frame<132&&typeof drawLoser!=="function"))return false;
        ctx.save();try{
          for(const j of m.seq[frame]){
            const [sid,name,sx,sy,tx,ty,mul,alpha]=m.rows[j];
            ctx.save();try{
              ctx.translate(tx/20,ty/20);ctx.scale(sx/65536,sy/65536);ctx.globalAlpha*=alpha/256;
              if(name==="ct_char"){ctx.scale(3,3);drawLoser(ctx);}
              else if(name==="ct_score")drawScore(ctx,score);
              else{if(mul!==256)ctx.filter="brightness("+mul/256+")";glyph(ctx,sid,m.reg[sid][0],m.reg[sid][1]);}
            }finally{ctx.restore();}
          }
          const button=buttons(frame).find(b=>b.name===arrow);
          if(button&&Number.isInteger(arrowFrame)&&arrowFrame>=1&&arrowFrame<=14)glyph(ctx,"arrow"+arrowFrame,button.anchorX-29,button.anchorY-17.5);
        }finally{ctx.restore();}
        return true;
      },dispose(){if(live.delete(pack))image.close();},
    });live.add(pack);return pack;
  }catch{image?.close();return null;}
}
