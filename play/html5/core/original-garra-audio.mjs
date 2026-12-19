import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base=new URL("../original-assets/garra-audio/",import.meta.url), owned=new WeakMap();
const unavailable=Object.freeze({state:"unavailable"});
const manifestSha="005139b3bf3b03fd79c7bc689895d6dfebaadbbff52a2af4bc938ba1a4783712";
const sourceSha="505853112b576cfb3d13c0d49018d4c4ecceb197fda268151adb2ebfc047d3df";
export const ORIGINAL_GARRA_AUDIO_IDS=Object.freeze([27,53,10,8]);
const specs=Object.freeze({
  27:Object.freeze({file:"garra-root-43.wav",rate:22050,frames:11520,seek:0}),
  53:Object.freeze({file:"garra-root-47.wav",rate:11025,frames:4130,seek:1661}),
  10:Object.freeze({file:"garra-portal.wav",rate:22050,frames:8992,seek:1671}),
  8:Object.freeze({file:"garra-bisha.wav",rate:11025,frames:13248,seek:0}),
});

export const isVerifiedOriginalGarraAudio=pack=>owned.has(pack);
export const getOriginalGarraAudioBuffers=pack=>owned.get(pack);

export async function loadOriginalGarraAudio(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return unavailable;
  try{
    const manifest=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",12288);
    if(await winnerDigest(manifest)!==manifestSha)return unavailable;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(manifest));
    if(m.schema!=="bvn33-garra-assist-audio/v1"||m.id!=="garra"||m.rootFrames!==85||m.sourceSha256!==sourceSha||
        m.cues.length!==ORIGINAL_GARRA_AUDIO_IDS.length)return unavailable;
    const buffers=Object.create(null);
    for(const [i,id] of ORIGINAL_GARRA_AUDIO_IDS.entries()){
      const cue=m.cues[i], {file,rate,frames,seek}=specs[id], length=44+frames*2;
      if(cue.soundId!==id||cue.file!==file||cue.rate!==rate||cue.channels!==1||cue.pcmFrames!==frames||
          cue.seekSamples!==seek||cue.outPoint44100!==null||cue.byteLength!==length)return unavailable;
      const bytes=await readWinnerAssetBytes(new URL(file,base),"audio/wav",length);
      if(bytes.length!==length||await winnerDigest(bytes)!==cue.sha256)return unavailable;
      const buffer=await new OfflineAudioContext(1,1,rate).decodeAudioData(bytes.buffer);
      if(buffer.sampleRate!==rate||buffer.numberOfChannels!==1||buffer.length!==frames)return unavailable;
      buffers[id]=buffer;
    }
    const pack=Object.freeze({state:"verified",dispose(){owned.delete(pack);}});
    owned.set(pack,Object.freeze(buffers));
    return pack;
  }catch{return unavailable;}
}
