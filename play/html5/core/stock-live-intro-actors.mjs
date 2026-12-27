import {isVerifiedOriginalIntroActors,findOriginalIntroActorRow} from "./original-intro-actors.mjs";
import {isVerifiedOriginalIntroActorAudio,readOriginalIntroActorAudioFrame,originalIntroActorEnvelopeAt} from "./original-intro-actor-audio.mjs";
import {ownsStockTeamLeeReversal,ownsStockTeamSwapReceipt} from "./stock-team-battle-world.mjs";
import {isStockTeamExtraBasePair} from "./stock-team-ichigo-mirror.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {STOCK_FIRST_ROUND_INTRO} from "./stock-first-round-intro.mjs";

// Signed first-form actor presentation for a real intro controller. Locked
// and no operation until the host passes an actual authored intro command.
export function createStockLiveIntroActors(art,sounds,{getSfxGain}={}){
  if(!isVerifiedOriginalIntroActors(art)||!isVerifiedOriginalIntroActorAudio(sounds))
    throw new TypeError("Original intro actor pictures and audio are both required");
  let context=null,disposed=false,live=null;
  const used=new Set(),voices=new Set();
  function emit(cue,at){
    if(context?.state!=="running")return;
    const value=getSfxGain?.();
    const level=Number.isFinite(value)&&value>=0&&value<=1?value:cue.volume;
    const source=context.createBufferSource();source.buffer=cue.buffer;
    const nodes=[source];
    if(!cue.envelope.length){
      const gain=context.createGain();gain.gain.setValueAtTime(level,at);
      source.connect(gain).connect(context.destination);nodes.push(gain);
    }else{
      const channels=context.createChannelMerger(2),ends=cue.envelope.at(-1).position44100;
      const begin=originalIntroActorEnvelopeAt(cue,0);
      for(let ch=0;ch<2;ch++){
        const gain=context.createGain();
        gain.gain.setValueAtTime(begin[ch]*level,at);
        gain.gain.linearRampToValueAtTime(0,at+ends/44100);
        source.connect(gain);gain.connect(channels,0,ch);nodes.push(gain);
      }
      channels.connect(context.destination);nodes.push(channels);
    }
    const release=()=>{voices.delete(source);for(const node of nodes)node.disconnect();};
    voices.add(source);source.onended=release;source.start(at);
  }
  function playFrame(id,frame){
    const rows=readOriginalIntroActorAudioFrame(sounds,id,frame);
    if(context?.state==="running"){
      const at=context.currentTime;
      for(const cue of rows)emit(cue,at);
    }
    return Object.freeze(rows.map(c=>c.soundId));
  }
  return Object.freeze({
    unlock(){
      if(disposed)return;
      const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
      if(Audio){context??=new Audio();void context.resume().catch(()=>{});}
    },
    start(event,{teamResources,teamSwap}={}){
      const pair=ownsStockTeamReadyReceipt(teamResources,teamResources?.receipt)?teamResources.teams.map(t=>t[0].id):null;
      // A newly admitted native fighter occupies a seat already seen this match.
      // Its signed swap is one-use; a repeated seat or plain id is insufficient.
      const relay=event?.seat===2&&event.id==="naruto"&&ownsStockTeamLeeReversal(teamSwap,teamResources)||event?.seat===2&&teamSwap&&ownsStockTeamSwapReceipt(teamSwap,teamResources)&&
        teamSwap.cause==="ko"&&teamSwap.actualSwap&&teamSwap.retainedIdentity&&teamSwap.swaps.length===1&&teamSwap.swaps[0].seat===2&&
        (event.id==="ichigo"&&teamSwap.active.join(":")==="lee:ichigo"&&teamSwap.swaps[0].removed==="naruto"||
         event.id==="naruto"&&teamSwap.active.join(":")==="naruto:naruto"&&teamSwap.swaps[0].removed==="ichigo")&&teamSwap.swaps[0].added===event.id&&
        teamSwap.swaps[0].addedCacheKey===teamSwap.activeKeys[1]&&teamSwap.winner===1;
      const once=relay?teamSwap:event?.seat;
      const role=relay?(event.id==="ichigo"?1:2):pair&&(isStockTeamExtraBasePair(...pair)||pair[0]==="lee"&&pair[1]==="ichigo"&&event?.seat===2)&&pair[event?.seat-1]===event?.id?(event.id==="ichigo"?1:2):null;
      const authored=role?{...STOCK_FIRST_ROUND_INTRO.actors[role],seat:event.seat}:STOCK_FIRST_ROUND_INTRO.actors[event?.seat];
      if(disposed||live||!authored||used.has(once)||event.type!=="actor-intro"||
        event.id!==authored.id||event.label!==authored.label||event.startFrame!==authored.startFrame||
        event.idleFrame!==authored.idleFrame||event.actionState!==60)return false;
      if(!findOriginalIntroActorRow(art,authored.id,authored.startFrame))return false;
      used.add(once);
      live={...authored,frame:authored.startFrame,sounds:playFrame(authored.id,authored.startFrame)};
      return true;
    },
    step({animation=false}={}){
      if(!live||!animation)return null;
      const frame=live.frame+1;
      if(frame===live.idleFrame){
        const ended=Object.freeze({type:"intro-idle",seat:live.seat,id:live.id,sourceFrame:frame,drained:true,idleChildFrame:3});
        live=null;return ended;
      }
      const cel=findOriginalIntroActorRow(art,live.id,frame);
      if(!cel)throw new Error("Missing original intro actor frame");
      live={...live,frame,sounds:playFrame(live.id,frame)};
      return null;
    },
    read(){return live?Object.freeze({...live}):null;},
    dispose(){
      if(disposed)return;
      disposed=true;live=null;
      for(const voice of voices)voice.stop();
      if(context&&context.state!=="closed")void context.close().catch(()=>{});
      context=null;
    },
  });
}
