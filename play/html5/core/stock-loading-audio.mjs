import {originalLoadingAudioBuffer} from "./original-loading-audio.mjs";

// Construct only from the cryptographically identified original loading file.
// Unlock during real user activation, without starting any new music. The
// actual LoadingState build admits a one-way BGM transfer from selection.
function validGain(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1)
    throw new RangeError("Audio gain must be a number from 0 to 1");
  return value;
}

export function createStockLoadingAudio(pack,{musicGain=.7}={}) {
  musicGain=validGain(musicGain);
  const buffer=originalLoadingAudioBuffer(pack);
  if(!buffer)throw new TypeError("Original loading AudioBuffer required");
  let context=null, resuming=null, voice=null, gain=null;
  let transferred=false, destroyed=false;

  function beginIfReady(){
    if(!transferred||destroyed||voice||context?.state!=="running")return;
    const source=context.createBufferSource(), level=context.createGain();
    source.loop=true;
    source.buffer=buffer;
    level.gain.value=musicGain;
    source.connect(level).connect(context.destination);
    source.start();
    voice=source;gain=level;
  }

  return Object.freeze({
    unlock(){
      const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
      if(destroyed||!Audio)return Promise.resolve(false);
      try{
        context??=new Audio();
        if(context.state==="running"){beginIfReady();return Promise.resolve(true);}
        if(resuming)return resuming;
        resuming=context.resume().then(()=>{
          beginIfReady();return !destroyed&&context?.state==="running";
        }).catch(()=>false).finally(()=>{resuming=null;});
        return resuming;
      }catch{return Promise.resolve(false);}
    },
    setMusicGain(value){
      if(destroyed)return;
      musicGain=validGain(value);
      if(gain)gain.gain.value=musicGain;
    },
    handoffFrom(selectionAudio){
      if(transferred||destroyed)return false;
      if(typeof selectionAudio?.stopMusic!=="function")throw new TypeError("Active selection audio required");
      selectionAudio.stopMusic();
      transferred=true;
      beginIfReady();
      return true;
    },
    destroy(){
      if(destroyed)return;
      destroyed=true;
      if(voice){voice.stop();voice.disconnect();gain.disconnect();voice=null;gain=null;}
      if(context&&context.state!=="closed")void context.close().catch(()=>{});
      context=null;
    },
  });
}
