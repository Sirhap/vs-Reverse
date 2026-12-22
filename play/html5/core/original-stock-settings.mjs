import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {stockSettingsRows} from "./stock-settings-state.mjs";
const root=new URL("../assets/",import.meta.url);
const pins={
  "stock-settings":"b86d55f317eb161e240e3480009df61563de19a8778b4b5afcec8523bd862d86",
  "stock-settings-font":"41af631db4e7b79d980612a5773d36a69e6159d0d860f49bb23c0cadb68a080d",
  "stock-update-arrow":"f9975002c21f4b41897334fda05d16e8440cc1a3460156f1fe212ab984b8e890",
};
// Failing or stalled optional settings media must not strand the default title.
export async function loadOptionalHomeSettings(){
  const owner=new AbortController();
  let timer;
  const expired=new Promise(resolve=>{timer=setTimeout(()=>{owner.abort();resolve(null);},5000);});
  try{return await Promise.race([loadOriginalStockSettings({signal:owner.signal}),expired]);}
  finally{clearTimeout(timer);}
}
export async function loadOriginalStockSettings({signal}={}){
  const opened=new Set();
  const dispose=()=>{for(const b of opened)b.close();opened.clear();};
  const asset=async(dir,name,mime,max,pin)=>{
    if(!/^[a-z0-9-]+\.(png|json|mp3)$/.test(name)||!/^[0-9a-f]{64}$/.test(pin))throw new Error("Settings asset record");
    const bytes=await readWinnerAssetBytes(new URL(dir+"/"+name,root),mime,max,{signal});
    if(await winnerDigest(bytes)!==pin)throw new Error("Settings asset digest");
    return bytes;
  };
  const bitmap=async(dir,r)=>{
    const bytes=await asset(dir,r.name,"image/png",1800000,r.sha256);
    const image=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
    opened.add(image);
    if(image.width!==r.width||image.height!==r.height)throw new Error("Settings image bounds");
    return Object.freeze({image,x:r.x??0,y:r.y??0});
  };
  try{
    const [s,f,a]=await Promise.all(Object.entries(pins).map(async([dir,pin])=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(
      await asset(dir,"manifest.json","application/json",24000,pin)))));
    if(s.version!==1||s.background.symbol!==9||s.arrow.symbol!==3||a.symbol!==8||a.frames.length!==14||f.schema!==1)throw new Error("Settings schema");
    const labels=[...new Set(stockSettingsRows.flatMap(r=>[r.label,...(r.options??[]).map(o=>o.label)]))];
    const fetches=await Promise.allSettled([
      bitmap("stock-settings",s.background),bitmap("stock-settings",s.arrow),
      ...a.frames.map(r=>bitmap("stock-update-arrow",r)),
      ...labels.map(l=>bitmap("stock-settings-font",f.words[l])),
      (async()=>{
        const m=s.music, raw=await asset("stock-settings",m.name,"audio/mpeg",m.bytes,m.sha256);
        if(raw.length!==m.bytes)throw new Error("Settings audio length");
        const back=await new OfflineAudioContext(1,1,m.sampleRate).decodeAudioData(raw.buffer);
        if(back.numberOfChannels!==m.channels||back.sampleRate!==m.sampleRate||Math.abs(back.duration-m.durationSeconds)>.1)
          throw new Error("Settings audio format");
        return back;
      })(),
    ]);
    if(fetches.some(r=>r.status!=="fulfilled"))throw new Error("Settings bundle is incomplete");
    signal?.throwIfAborted();
    const [background,chevron,...rest]=fetches.map(r=>r.value);
    const arrow=Object.freeze(rest.slice(0,14)), words=Object.freeze(Object.fromEntries(labels.map((l,i)=>[l,rest[i+14].image])));
    return Object.freeze({background,chevron,arrow,words,back:rest.at(-1),dispose});
  }catch{dispose();return null;}
}
