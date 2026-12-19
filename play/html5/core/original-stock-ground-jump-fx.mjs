// Original BVN 3.3 effect.swf #181/#196 and linked PCM #7/#17.
// Clear terminal cells are preserved in the source-sized private atlas.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../original-assets/stock-jump-ground-effects/",import.meta.url);
export const groundJumpFxSource=Object.freeze({
  launch:Object.freeze({asset:"jump",symbol:181,sound:7,w:38,h:22,x:-19.3,y:-19,
    visible:8,rate:11025,samples:8064,png:"c1e692d973f8be4393c4328be6129447738ed340b2351c091c119e4448e28bc7",
    pcm:"36db89cab9d455e292554f98715a92dded8579203a3c32117d75cca606ebb7e3"}),
  land:Object.freeze({asset:"land",symbol:196,sound:17,w:37,h:17,x:-19.05,y:-10.6,
    visible:7,rate:22050,samples:3990,png:"2745e8f4266994cbbb71aa9f8f6d0b48121ca6eb50ccb2b38fdefb5e12b423e5",
    pcm:"c8d6d02fddc9b3f85890b6edc0b645f3f47af690da840f4e7f9a3c24fbda38bd"}),
});
const verified=new WeakSet();
export const isVerifiedOriginalStockGroundJumpFx=p=>verified.has(p);

export async function loadOriginalStockGroundJumpFx(){
  if(base.origin!==globalThis.location?.origin||!globalThis.OfflineAudioContext||!globalThis.crypto?.subtle)return null;
  const images=Object.create(null),audio=Object.create(null);
  const read=async(name,mime,limit,hash)=>{
    const data=await readWinnerAssetBytes(new URL(name,base),mime,limit);
    if(await winnerDigest(data)!==hash)throw new Error("Unexpected original stock jump media");
    return data;
  };
  try{
    for(const [key,s] of Object.entries(groundJumpFxSource)){
      const [png,pcm]=await Promise.all([read(s.asset+".png","image/png",20000,s.png),
        read(s.asset+".wav","audio/wav",44+2*s.samples,s.pcm)]);
      const image=images[key]=await createImageBitmap(new Blob([png],{type:"image/png"}));
      const sound=audio[s.sound]=await new OfflineAudioContext(1,1,s.rate).decodeAudioData(pcm.buffer);
      if(image.width!==9*s.w||image.height!==s.h||sound.sampleRate!==s.rate||
        sound.numberOfChannels!==1||sound.length!==s.samples)throw new Error("Unexpected jump source bounds");
    }
    const pack=Object.freeze({images:Object.freeze(images),audio:Object.freeze(audio)});
    verified.add(pack);
    return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return null;
  }
}
