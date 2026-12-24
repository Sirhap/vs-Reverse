// One set of verified UI/actor images per arcade route; each loss creates its own scene.
import {loadOriginalArcadeContinue} from "./original-arcade-continue.mjs";
import {loadOriginalContinueNaruto} from "./original-continue-naruto.mjs";
import {loadOriginalContinueIchigo} from "./original-continue-ichigo.mjs";
import {mountStockArcadeContinue} from "./stock-arcade-continue-host.mjs";
export function createHomeArcadeContinue({canvas,getMusicGain,getSfxGain}){
  const owner=new AbortController(),{signal}=owner;let assets=null,narutoActor=null,context=null,ui=null;
  function unlock(){
    const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
    if(!Audio||signal.aborted)return;
    try{context??=new Audio();if(context.state==="suspended")void context.resume().catch(()=>{});}catch{}
  }
  function prepare(){if(!assets&&!signal.aborted)assets=Promise.all([
    loadOriginalArcadeContinue({signal}),loadOriginalContinueIchigo({signal})
  ]);}
  function close(){ui?.dispose();ui=null;}
  async function enter(options){
    if(!assets||signal.aborted)return false;
    const [pack,ichigo]=await assets;const actor=options.mission?.p1?.fighter==="naruto"?await (narutoActor??=loadOriginalContinueNaruto({signal})):ichigo;if(signal.aborted)return false;
    ui=mountStockArcadeContinue({canvas,pack,actor,audioContext:context,getMusicGain,getSfxGain,...options});return !!ui;
  }
  return {prepare,unlock,enter,close,get audioContext(){return context;},read:()=>ui?.read()??null,dispose(){
    if(signal.aborted)return;owner.abort();close();void assets?.then(([p,a])=>{p?.dispose();a?.dispose();});
    void narutoActor?.then(a=>a?.dispose());
    if(context&&context.state!=="closed")void context.close().catch(()=>{});
  }};
}
