// Original EffectModel ghost_step: XG_ghost_step #313 + snd_ghost_step #21.
// This is the walk-loop dust/one-shot, NOT the missing main snd_ghost_jump.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {isGroundGhostActive} from "./stock-first-ghost-step.mjs";

const root=new URL("../assets/stock-ghost-step-fx/",import.meta.url);
const pins=Object.freeze({
  manifest:"95c6860e08016c99ac7b1d6fd545c3e8ca83ceb42b38188e2c01039c2fbffc46",
  png:"0e9dbc7c07fe0859e95baa34364a6080d10bdf1967e7a013e88d32a90ee4c95e",
  pcm:"f3d2101ecb5001ff8ae8da886a2502b88d546291c0063c045f8b8c46142d0df7",
});
const freeze=Object.freeze,owned=new WeakSet();
export const isOriginalStockGhostStepFx=pack=>owned.has(pack);
// This pinned WAV is mono PCM16. Copy each exact decoded integer sample into
// Web Audio's float buffer rather than passing through an implementation's
// generic media decoder (which may introduce digital rounding).
export function readGhostStepPcm16(bytes){
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(bytes.length!==31980||d.getUint32(0)!==0x52494646||d.getUint32(4,true)!==31972||
    d.getUint32(8)!==0x57415645||d.getUint32(12)!==0x666d7420||d.getUint32(16,true)!==16||
    d.getUint16(20,true)!==1||d.getUint16(22,true)!==1||d.getUint32(24,true)!==22050||
    d.getUint32(28,true)!==44100||d.getUint16(32,true)!==2||d.getUint16(34,true)!==16||
    d.getUint32(36)!==0x64617461||d.getUint32(40,true)!==31936)throw Error("Wrong original ghost_step PCM16 header");
  const samples=new Float32Array(15968);
  for(let i=0;i<samples.length;i++)samples[i]=d.getInt16(44+2*i,true)/32768;
  return samples;
}

export async function loadOriginalStockGhostStepFx(){
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext||
    typeof globalThis.createImageBitmap!=="function")return null;
  let image;
  const read=async(file,mime,size,hash)=>{
    const bytes=await readWinnerAssetBytes(new URL(file,root),mime,size);
    if(bytes.length!==size||await winnerDigest(bytes)!==hash)throw Error("Unverified ghost_step source");
    return bytes;
  };
  try{
    const [manifest,png,wav]=await Promise.all([
      read("manifest.json","application/json",3259,pins.manifest),
      read("ghost-step.png","image/png",14797,pins.png),
      read("ghost-step.wav","audio/wav",31980,pins.pcm)
    ]);
    const meta=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(manifest));
    if(meta.source.sprite!==313||meta.cacheFrames!==15||meta.blend!=="add"||meta.audio.symbol!==21||meta.audio.samples!==15968||
      meta.cells.length!==15||meta.cells.some((c,i)=>c.frame!==i+1||c.shapeId!==282+2*i||c.sw!==49||c.sh!==43||c.x!==-44||c.y!==-40.5))
      throw Error("Unexpected ghost_step geometry");
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    const buffer=new OfflineAudioContext(1,1,22050).createBuffer(1,15968,22050);
    buffer.copyToChannel(readGhostStepPcm16(wav),0);
    if(image.width!==255||image.height!==135||buffer.sampleRate!==22050||buffer.numberOfChannels!==1||buffer.length!==15968)
      throw Error("Unexpected ghost_step asset bounds");
    const pack=freeze({image,cells:freeze(meta.cells.map(freeze)),audio:freeze({21:buffer}),dispose(){if(owned.delete(pack))image.close();}});
    owned.add(pack);return pack;
  }catch{image?.close();return null;}
}
// EffectVO caches source F1..15; EffectView.start paints F1, first
// renderAnimate paints F1 again, autoRemove checks last cache slot before
// painting it, so cache F15 is not painted by this one-shot.
export function ghostStepSourceFrame(age){return Number.isSafeInteger(age)&&age>=0&&age<15?Math.max(1,age):null;}
export function createStockGhostStepFx(pack,playSound){
  if(!owned.has(pack)||typeof playSound!=="function")throw TypeError("Signed ghost_step pack and sound required");
  let instances=[],events=[],nextId=0,fxTick=0,draws=0;
  const consumed=new WeakSet();
  const emit=(type,data)=>{events.push(freeze({type,fxTick,...data}));if(events.length>16)events.shift();};
  return freeze({
    observe(previous,current){
      // FighterMC reaches own source walk callbacks (#499 F14/F22;
      // #642/#952 F12/F20) on a real ghost-owned animation
      // callback. Ordinary walk, copied receipts, retry and stalled poses
      // cannot generate the distinct original ghost-step sound.
      if(!owned.has(pack)||!isGroundGhostActive(current)||!(current.actorSymbol===499?[14,22]:[12,20]).includes(current.frame)||previous.frame===current.frame||
         !isGroundGhostActive(previous)||current.ghostStep.sourceSymbol!==previous.ghostStep.sourceSymbol||current.ghostStep.steps!==previous.ghostStep.steps+1||
         consumed.has(current.ghostStep)||![current.x,current.y].every(Number.isFinite)||![1,-1].includes(current.facing))return false;
      consumed.add(current.ghostStep);
      const e={id:++nextId,age:0,x:current.x,y:current.y,facing:current.facing,walkFrame:current.frame};
      instances.push(e);emit("spawn",{...e,sound:21,symbol:313});playSound(21);return true;
    },
    advance(animation){
      if(animation!==true)return;
      fxTick++;
      // Source EffectCtrl increments its forward index even if the current
      // EffectView removes itself, skipping its successor that callback.
      for(let i=0;i<instances.length;i++){
        const e=instances[i];
        if(ghostStepSourceFrame(++e.age)===null){instances.splice(i,1);emit("remove",{id:e.id,age:e.age});}
      }
    },
    draw(ctx){
      if(!owned.has(pack))return;
      for(const e of instances){
        const f=pack.cells[ghostStepSourceFrame(e.age)-1];
        ctx.save();try{
          ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;
          ctx.translate(e.x,e.y);ctx.scale(e.facing,1);
          ctx.drawImage(pack.image,f.sx,f.sy,f.sw,f.sh,f.x,f.y,f.sw,f.sh);draws++;
        }finally{ctx.restore();}
      }
    },
    read(){return freeze({available:true,fxTick,draws,instances:freeze(instances.map(e=>freeze({...e,sourceFrame:ghostStepSourceFrame(e.age)}))),events:freeze([...events])});},
    clear(){instances=[];events=[];nextId=fxTick=draws=0;}
  });
}
