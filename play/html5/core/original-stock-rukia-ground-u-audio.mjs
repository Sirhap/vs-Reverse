import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../original-assets/stock-rukia-ground-u-audio/",import.meta.url);
const pin="2d045161a30fe6b081f9ea5d8dec1bc906f9fdbab8cbf36088b2ece08b642399";
const fighter="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a";
const cues=[
  {soundId:77,actorFrame:339,rate:44100,channels:2,pcmFrames:25344,sourcePCMFrames:25344,startSoundInPoint44:0,decodedPCMFrames:25344,swfSeekSamples:0,
    sha256:"55d5953b09834587dd5f2fb739a19ccf546a814341e6763c2e1333a258d6e04f"},
  {soundId:82,actorFrame:341,rate:22050,channels:1,pcmFrames:11291,sourcePCMFrames:12691,startSoundInPoint44:2800,decodedPCMFrames:15552,swfSeekSamples:1633,
    sha256:"9f6dcd62d315028b4e558977da98f9ef6214505b474fe3de069b331b8fefc674"},
];

function wavMatches(bytes,c) {
  const block=c.channels*2,len=c.pcmFrames*block;
  if(bytes.length!==44+len)return false;
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const u32=(i)=>v.getUint32(i,true),u16=(i)=>v.getUint16(i,true);
  return u32(0)===0x46464952&&u32(4)===36+len&&u32(8)===0x45564157&&
    u32(12)===0x20746d66&&u32(16)===16&&u16(20)===1&&u16(22)===c.channels&&
    u32(24)===c.rate&&u32(28)===c.rate*block&&u16(32)===block&&u16(34)===16&&
    u32(36)===0x61746164&&u32(40)===len;
}

export async function loadOriginalStockRukiaGroundUAudio() {
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return null;
  try {
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",root),"application/json",16384);
    if(await winnerDigest(bytes)!==pin)return null;
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(m.schema!=="bvn33-stock-rukia-ground-u-audio/v1"||m.source?.actorId!==499||m.source?.outerFrame!==2||
       m.source?.sha256!==fighter||!Array.isArray(m.startSounds)||m.startSounds.length!==2)return null;
    const audio={};
    for(const [i,c] of cues.entries()){
      const row=m.startSounds[i],file="rukia-ground-u-"+c.soundId+".wav";
      const byteLength=44+c.pcmFrames*c.channels*2;
      if(row?.file!==file||row.byteLength!==byteLength||
         !Object.entries(c).every(([key,value])=>row[key]===value))return null;
      const raw=await readWinnerAssetBytes(new URL(file,root),"audio/wav",byteLength);
      if(!wavMatches(raw,c)||await winnerDigest(raw)!==c.sha256)return null;
      const buffer=await new OfflineAudioContext(c.channels,1,c.rate).decodeAudioData(raw.buffer);
      if(buffer.numberOfChannels!==c.channels||buffer.sampleRate!==c.rate||buffer.length!==c.pcmFrames)return null;
      audio[c.soundId]=buffer;
    }
    return Object.freeze({manifest:pin,audio:Object.freeze(audio)});
  } catch {return null;}
}
