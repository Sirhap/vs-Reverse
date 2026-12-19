import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../original-assets/selection-audio/",import.meta.url);
const pin="85fc779280840143253508f0ec944af590f2b43edce77fa11523b1209845dba4";
const rows=Object.freeze([
  [223,"focus.wav",6341,"2fc458ed237b4945bdc05156028ee430865aad032b144937ed2f642ae4fc9eb0"],
  [224,"confirm.wav",13750,"db4e207748972f0c171f00758ca2bafeebebf0cef9300fb2b2c8150055b91694"],
]);

export async function loadOriginalStockPracticePauseAudio(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return null;
  try{
    const raw=await readWinnerAssetBytes(new URL("selection-audio.json",root),"application/json",16384);
    if(await winnerDigest(raw)!==pin)return null;
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(manifest.schema!=="bvn33-selection-audio/v1"||manifest.cues?.length!==rows.length)return null;
    const audio={};
    for(const [i,[id,file,frames,hash]] of rows.entries()){
      const c=manifest.cues[i],length=44+2*frames;
      if(c.soundId!==id||c.file!==file||c.rate!==22050||c.channels!==1||c.pcmFrames!==frames||
         c.byteLength!==length||c.sha256!==hash)return null;
      const bytes=await readWinnerAssetBytes(new URL(file,root),"audio/wav",length);
      if(bytes.length!==length||await winnerDigest(bytes)!==hash)return null;
      const buffer=await new OfflineAudioContext(1,1,22050).decodeAudioData(bytes.buffer);
      if(buffer.sampleRate!==22050||buffer.numberOfChannels!==1||buffer.length!==frames)return null;
      audio[id]=buffer;
    }
    return Object.freeze({manifest:pin,audio:Object.freeze(audio)});
  }catch{return null;}
}
