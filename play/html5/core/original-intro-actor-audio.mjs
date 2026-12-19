import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const base=new URL("../original-assets/intro-actor-audio/",import.meta.url);
const manifestSha="963553de4f40a60f8d2d19118f2af8becd3bb896e0ffac1956218a8994e50d05";
const tracks=new WeakMap(), owners=new WeakMap();
const unavailable=Object.freeze({state:"unavailable"}), empty=Object.freeze([]);
const actorSpecs=Object.freeze({
  ichigo:Object.freeze({symbolId:642,entry:861,frames:Object.freeze([[871,508]])}),
  naruto:Object.freeze({symbolId:737,entry:1118,frames:Object.freeze([[1121,75],[1148,654],[1148,75]])}),
});
const waveSpecs=Object.freeze({
  508:Object.freeze({id:"ichigo",file:"ichigo-508.wav",rate:22050,channels:1,frames:49737,seek:1633}),
  75:Object.freeze({id:"naruto",file:"naruto-75.wav",rate:11025,channels:1,frames:9792,seek:0}),
  654:Object.freeze({id:"naruto",file:"naruto-654.wav",rate:22050,channels:2,frames:40320,seek:0}),
});
const envelopeLevels=Object.freeze([
  Object.freeze({position44100:0,leftLevel:16532,rightLevel:15646}),
  Object.freeze({position44100:33366,leftLevel:0,rightLevel:0}),
]);
const tags=Object.freeze({508:"fc0100",75:"4b0008020000000094401e3d5682000000000000",654:"8e0200"});

export const isVerifiedOriginalIntroActorAudio=pack=>tracks.has(pack);
export function readOriginalIntroActorAudioFrame(pack,id,frame){
  if(!Number.isInteger(frame)||!Object.hasOwn(actorSpecs,id))return empty;
  return tracks.get(pack)?.[id]?.[frame]??empty;
}

// SWF SOUNDENVELOPE positions are ALWAYS in 44.1 kHz ticks, regardless of
// the cue's native sample rate. This returns only the authored balance/gain,
// before the source's independent .7 sound-volume slider. No playback here.
export function originalIntroActorEnvelopeAt(cue,position44100){
  if(!tracks.has(owners.get(cue))||!Number.isFinite(position44100)||position44100<0)return null;
  if(!cue.envelope.length)return Object.freeze([1,1]);
  const [start,end]=cue.envelope; const remaining=Math.max(0,1-position44100/end.position44100);
  return Object.freeze([start.leftLevel*remaining/32768,start.rightLevel*remaining/32768]);
}

export async function loadOriginalIntroActorAudio(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return unavailable;
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",16384);
    if(await winnerDigest(bytes)!==manifestSha)return unavailable;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(m.schema!=="bvn33-stock-intro-actor-audio/v1"||m.envelopeClock!==44100||m.envelopeUnityLevel!==32768||
        m.defaultSoundVolume!==0.7||m.assets.length!==3)return unavailable;
    const buffers=Object.create(null);
    for(const id of [508,75,654]){
      const cue=m.assets.find(row=>row.soundId===id), spec=waveSpecs[id];
      const {file,rate,channels,frames,seek}=spec,length=44+frames*channels*2;
      if(cue?.actor!==spec.id||cue.file!==file||cue.rate!==rate||cue.channels!==channels||cue.frames!==frames||
          cue.seekSamples!==seek||cue.byteLength!==length)return unavailable;
      const raw=await readWinnerAssetBytes(new URL(file,base),"audio/wav",length);
      if(raw.length!==length||await winnerDigest(raw)!==cue.sha256)return unavailable;
      const buffer=await new OfflineAudioContext(channels,1,rate).decodeAudioData(raw.buffer);
      if(buffer.numberOfChannels!==channels||buffer.sampleRate!==rate||buffer.length!==frames)return unavailable;
      buffers[id]=buffer;
    }
    const root=Object.create(null), pending=[];
    for(const [id,spec] of Object.entries(actorSpecs)){
      const info=m.actors[id], rows=Object.create(null);
      if(info.symbolId!==spec.symbolId||info.outerFrame!==2||info.entryLabelFrame!==spec.entry||
          info.orderedCues.length!==spec.frames.length)return unavailable;
      for(const [i,[frame,soundId]] of spec.frames.entries()){
        const raw=info.orderedCues[i], envelope=soundId===75?envelopeLevels:empty;
        if(raw.frame!==frame||raw.soundId!==soundId||raw.startSoundHex!==tags[soundId]||raw.envelope.length!==envelope.length||
            raw.envelope.some((p,j)=>p.position44100!==envelope[j].position44100||p.leftLevel!==envelope[j].leftLevel||
              p.rightLevel!==envelope[j].rightLevel))return unavailable;
        const cue=Object.freeze({actor:id,frame,soundId,buffer:buffers[soundId],envelope,volume:m.defaultSoundVolume});
        (rows[frame]??=[]).push(cue);pending.push(cue);
      }
      Object.values(rows).forEach(Object.freeze);root[id]=Object.freeze(rows);
    }
    const pack=Object.freeze({state:"verified",dispose(){tracks.delete(pack);}});
    tracks.set(pack,Object.freeze(root));
    for(const cue of pending)owners.set(cue,pack);
    return pack;
  }catch{return unavailable;}
}
