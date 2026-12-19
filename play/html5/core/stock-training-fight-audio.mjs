import {getOriginalFightBgmBuffer,isVerifiedOriginalFightBgmTrack} from "./original-stock-fight-bgm.mjs";

// The host is responsible for calling unlock from an existing trusted menu
// gesture and for completing the Mode 40 loading handoff before startMap.
export function createStockTrainingFightMusic({getMusicGain=()=>.7}={}){
  let context=null,resuming=null,voice=null,gain=null,started=false,disposed=false;
  const silence=()=>Promise.resolve(false);
  return Object.freeze({
    unlock(){
      if(disposed)return silence();
      if(context?.state==="running")return Promise.resolve(true);
      if(resuming)return resuming;
      const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
      if(!Audio)return silence();
      try{
        context??=new Audio();
        const owner=context;
        resuming=Promise.resolve(owner.resume()).then(
          ()=>!disposed&&context===owner&&owner.state==="running",()=>false
        ).finally(()=>{resuming=null;});
        return resuming;
      }catch{return silence();}
    },
    startMap(pack){
      if(disposed||started||context?.state!=="running"||!isVerifiedOriginalFightBgmTrack(pack)||
         pack.id!=="map"||pack.url!=="assets/bgm/city.mp3"||pack.rate!==1)return false;
      const buffer=getOriginalFightBgmBuffer(pack);
      if(buffer?.sampleRate!==16000||buffer.numberOfChannels!==2||buffer.length!==479808)return false;
      let source,level;
      try{
        source=context.createBufferSource();
        level=context.createGain();
        source.buffer=buffer;
        source.loop=true;
        const value=getMusicGain();
        level.gain.value=Number.isFinite(value)&&value>=0&&value<=1?value:.7;
        source.connect(level).connect(context.destination);
        // Original SoundCtrl.playFightBGM("map") bypasses theme chance.
        source.start(0,0);
        voice=source;gain=level;started=true;
        return true;
      }catch{
        source?.disconnect();
        level?.disconnect();
        return false;
      }
    },
    dispose(){
      if(disposed)return;
      disposed=true;
      if(voice){voice.stop();voice.disconnect();gain.disconnect();voice=gain=null;}
      const owner=context;
      context=null;
      if(owner&&owner.state!=="closed")void owner.close().catch(()=>{});
    },
  });
}
