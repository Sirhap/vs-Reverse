// WinnerState's ordinary Naruto face, quotes and common sounds are original ZIP members.
// #41 is unavailable as an independent layer: the layout below is ours, not a restored SWF.
// The existing WinnerState host owns F92/6500ms clocks, only it accepts trusted input,
// consumes series receipts and advances the signed mission after the F26 transition.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-arcade-winner/",import.meta.url),live=new WeakSet();
const pin="c82ba155fc71769e029e731d7d2dfe192477f9e29e00c55f1b7e5914d08cab58";
const rect=(x,y,width,height)=>Object.freeze({x,y,width,height});
const faceRect=rect(250,162,300,250);
const buttons=Object.freeze({more:rect(24,526,190,52),continue:rect(305,526,190,52),exit:rect(586,526,190,52)});
const labels=Object.freeze({more:"MORE",continue:"CONTINUE",exit:"TITLE"});
export const isStockArcadeNarutoWinnerMedia=pack=>live.has(pack);

export async function loadStockArcadeNarutoWinnerMedia({signal}={}){
  let face=null;
  try{
    async function read(file,mime,limit,sha256){
      const bytes=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});
      if(await winnerDigest(bytes)!==sha256)throw Error("Naruto Winner media mismatch");
      return bytes;
    }
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("naruto/manifest.json","application/json",4096,pin)));
    if(m.fighter!=="naruto"||m.schema!=="bvn33-arcade-naruto-winner-media/v1")throw Error("Naruto Winner identity");
    const a=m.face,raw=await read("naruto/"+a.file,"image/png",a.bytes,a.sha256);
    face=await createImageBitmap(new Blob([raw],{type:"image/png"}));
    if(face.width!==a.width||face.height!==a.height)throw Error("Naruto Winner face dimensions");
    const sounds={};
    for(const [key,v] of Object.entries(m.audio)){
      const bytes=await read(v.file,"audio/mpeg",v.bytes,v.sha256);
      const b=await new OfflineAudioContext(v.channels,1,v.rate).decodeAudioData(bytes.buffer);
      if(b.numberOfChannels!==v.channels||b.length!==v.frames||b.sampleRate!==v.rate)throw Error("Winner sound dimensions");
      sounds[key]=b;
    }
    function hitTest(x,y,frame,age){
      if(!live.has(pack)||frame!==92||!Number.isSafeInteger(age)||age<91||!Number.isFinite(x)||!Number.isFinite(y))return null;
      for(const [name,r] of Object.entries(buttons))
        if(x>=r.x&&x<r.x+r.width&&y>=r.y&&y<r.y+r.height)return name;
      return null;
    }
    function paint(ctx,{frame,age,score,quote,hover=null,down=null}={}){
      if(!live.has(pack)||!Number.isSafeInteger(age)||age<0||frame!==Math.min(92,age+1)||
         !Number.isSafeInteger(score)||score<0||!m.quotes.includes(quote))return false;
      ctx.save();
      try{
        const bg=ctx.createLinearGradient(0,0,800,600);bg.addColorStop(0,"#211c24");bg.addColorStop(1,"#452618");
        ctx.fillStyle=bg;ctx.fillRect(0,0,800,600);
        ctx.strokeStyle="#ffb765";ctx.lineWidth=2;ctx.strokeRect(16,16,768,568);
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#f8e0bb";
        ctx.font='bold 48px sans-serif';ctx.fillText("WINNER",400,55);
        ctx.font='15px sans-serif';ctx.fillText("漩涡 · 鸣人 / ORIGINAL FACE · PROJECT LAYOUT",400,96);
        ctx.fillStyle="#171621";ctx.fillRect(234,146,332,282);
        ctx.strokeStyle="#ffb765";ctx.strokeRect(234,146,332,282);
        ctx.globalAlpha=Math.min(1,frame/24);ctx.drawImage(face,faceRect.x,faceRect.y);ctx.globalAlpha=1;
        ctx.fillStyle="#fff2df";ctx.font="bold 28px sans-serif";
        ctx.fillText("SCORE "+score,400,123);
        if(frame===92){
          ctx.fillStyle="#f7dfc1";ctx.fillRect(28,438,744,74);
          ctx.fillStyle="#221c21";ctx.font='18px SimHei,"Noto Sans CJK SC",sans-serif';
          const lines=quote.split("|");
          // Source WinnerState.setText performs the same explicit line break.
          lines.forEach((line,i)=>ctx.fillText(line,400,475+(i-(lines.length-1)/2)*23,710));
          for(const [name,r] of Object.entries(buttons)){
            ctx.fillStyle=down===name&&hover===name?"#c96b31":hover===name?"#ffe2aa":name==="continue"?"#ffb765":"#e9d9cd";
            ctx.fillRect(r.x,r.y,r.width,r.height);ctx.strokeStyle="#392b30";
            ctx.strokeRect(r.x,r.y,r.width,r.height);ctx.fillStyle="#211c24";ctx.font="bold 20px sans-serif";
            ctx.fillText(labels[name],r.x+r.width/2,r.y+r.height/2);
          }
        }
      }finally{ctx.restore();}
      return true;
    }
    if(signal?.aborted)throw Error("aborted");
    const pack=Object.freeze({fighter:"naruto",layout:"project-owned",quotes:Object.freeze([...m.quotes]),faceRect,buttons,paint,hitTest,
      sound:key=>live.has(pack)&&Object.hasOwn(sounds,key)?sounds[key]:null,
      dispose(){if(live.delete(pack))face.close();}});
    live.add(pack);return pack;
  }catch{face?.close();return null;}
}
