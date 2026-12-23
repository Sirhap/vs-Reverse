// Original #229/#70 WinnerState layers for the restored SINGLE first-form Ichigo route.
// No win selection, score mutation, timers, URL navigation or result authorisation here.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-arcade-winner/",import.meta.url),live=new WeakSet();
export const ARCADE_WINNER_PIN="55b63f966b91685e0a63a3be75e81df2231a8b60ae67995e7f07d61e3dcd5489";
export const isOriginalArcadeWinner=pack=>live.has(pack);
export async function loadOriginalArcadeWinner({signal}={}){
  const images={},tints=new Map();
  try{
    async function read(file,type,max,pin){
      const b=await readWinnerAssetBytes(new URL(file,base),type,max,{signal});
      if(await winnerDigest(b)!==pin)throw Error("Winner data mismatch");
      return b;
    }
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",65536,ARCADE_WINNER_PIN)));
    if(m.source!=="969ea5e3d78d78e2e08abd6e9d1df8f89a20a7dde68922f0728509c7024ec4f9"||
       m.binary!==229||m.symbol!==70||m.seq.length!==92||m.quotes.length!==3)throw Error("Winner source");
    for(const [key,a] of Object.entries(m.images)){
      const bytes=await read(a.file,"image/png",a.bytes,a.sha256);
      const im=images[key]=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
      if(im.width!==a.width||im.height!==a.height)throw Error("Winner dimensions");
    }
    const sounds={};
    for(const [key,a] of Object.entries(m.audio)){
      const bytes=await read(a.file,"audio/mpeg",a.bytes,a.sha256);
      const b=await new OfflineAudioContext(a.channels,1,a.rate).decodeAudioData(bytes.buffer);
      if(b.numberOfChannels!==a.channels||b.length!==a.frames||b.sampleRate!==a.rate)throw Error("Winner sound");
      sounds[key]=b;
    }
    function view(w,h){return new OffscreenCanvas(w,h);}
    function cell(ctx,key,x,y){
      const r=m.cells[key];ctx.drawImage(images.layers,...r,x,y,r[2],r[3]);
    }
    // Cache exact additive RGB transforms, not multiplicative CSS brightness. Preserve alpha.
    function drawLayer(ctx,id,amount){
      const [x,y]=m.reg[id];
      if(!amount){cell(ctx,id,x,y);return;}
      const key=id+":"+amount;
      if(!tints.has(key)){
        const [,,w,h]=m.cells[id],v=view(w,h),c=v.getContext("2d",{willReadFrequently:true});
        cell(c,id,0,0);
        const d=c.getImageData(0,0,w,h);
        for(let i=0;i<d.data.length;i+=4){d.data[i]+=amount;d.data[i+1]+=amount;d.data[i+2]+=amount;}
        c.putImageData(d,0,0);tints.set(key,v);
      }
      ctx.drawImage(tints.get(key),x,y);
    }
    function scoreText(ctx,score){
      const chars=[..."SCORE "+score],adv=c=>c===" "?10:m.cells["font"+c][2]-8;
      let x=-chars.reduce((s,c)=>s+adv(c),8)/2;
      for(const c of chars){if(c!==" ")cell(ctx,"font"+c,x,-22);x+=adv(c);}
    }
    const masks=new Map();
    for(const [button] of m.buttons){
      const key="b"+button+"4",[,,w,h]=m.cells[key],c=view(w,h).getContext("2d",{willReadFrequently:true});
      cell(c,key,0,0);masks.set(button,c.getImageData(0,0,w,h));
    }
    function transform(ctx,r){ctx.translate(r[3]/20,r[4]/20);ctx.scale(r[1]/65536,r[2]/65536);}
    function hitTest(x,y,f,age){
      if(!live.has(pack)||f!==92||!Number.isSafeInteger(age)||age<91||!Number.isFinite(x)||!Number.isFinite(y))return null;
      const group=m.seq[f-1].map(i=>m.rows[i]).find(r=>r[0]===68);
      for(const [name,dx,dy] of m.buttons){
        const [ox,oy]=m.reg["b"+name+"4"];const mask=masks.get(name);
        const px=Math.floor((x-group[3]/20)*65536/group[1]-dx-ox),py=Math.floor((y-group[4]/20)*65536/group[2]-dy-oy);
        if(px>=0&&py>=0&&px<mask.width&&py<mask.height&&mask.data[(py*mask.width+px)*4+3])return name;
      }
      return null;
    }
    function paint(ctx,{frame,age,score,quote,hover=null,down=null}={}){
      if(!live.has(pack)||!Number.isSafeInteger(age)||age<0||frame!==Math.min(92,age+1)||
         !Number.isSafeInteger(score)||score<0||!m.quotes.includes(quote))return false;
      ctx.save();try{
        for(const i of m.seq[frame-1]){
          const r=m.rows[i],id=r[0];
          if(id===36){
            const n=Math.floor(age%30/2);
            ctx.drawImage(images.background,n%3*800,Math.floor(n/3)*600,800,600,0,0,800,600);continue;
          }
          ctx.save();try{
            transform(ctx,r);
            if(id===39)scoreText(ctx,score);
            else if(id===42||id===47)drawLayer(ctx,id,r[5]);
            else if(id===45){
              const sub=frame<92?1:Math.min(10,age-91+2);
              ctx.save();transform(ctx,m.txt[sub-1]);drawLayer(ctx,44,0);ctx.restore();
              if(sub===10){
                // Flash requested the platform SimHei device font, not an embedded glyph sheet.
                ctx.font='18px SimHei,"Noto Sans CJK SC",sans-serif';ctx.fillStyle="#000";
                ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(quote,33+548/2,55);
              }
            }else if(id===68){
              for(const [name,dx,dy] of m.buttons){
                const st=down===name&&hover===name?3:hover===name?2:1;
                if(name==="continue"&&st===1&&!m.blink[(age-(m.buttonFirst-1))%29])continue;
                const key="b"+name+st,[x,y]=m.reg[key];cell(ctx,key,dx+x,dy+y);
              }
            }
          }finally{ctx.restore();}
        }
      }finally{ctx.restore();}
      return true;
    }
    if(signal?.aborted)throw Error("aborted");
    const pack=Object.freeze({paint,hitTest,quotes:Object.freeze([...m.quotes]),sound:k=>live.has(pack)&&Object.hasOwn(sounds,k)?sounds[k]:null,
      dispose(){if(!live.delete(pack))return;for(const i of Object.values(images))i.close();tints.clear();masks.clear();}});
    live.add(pack);return pack;
  }catch{for(const i of Object.values(images))i.close();return null;}
}
