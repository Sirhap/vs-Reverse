// Exact source-authorized stock grid, two genuine portrait atlases, and
// separately preserved MP3/UI cues. Nothing is emitted until all agree.
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../original-assets/",import.meta.url), owned=new WeakSet();
const pins=Object.freeze({
  "character-select/grid.json":"84ce6b3ca171ae30b3d0ad4fd00b89d140dff6291d14d2d444c318f49ef3a7a5",
  "selection-portraits/manifest.json":"eea800437c7fa15ebd03e4574848b2bbd549da6cb0a103e59e60ecdbe533289f",
  "selection-portraits/small.png":"ce7747ad9e21385277870c150824a41174d4a7da07295a48fd17b91a7fa3f3e9",
  "selection-portraits/big.png":"c378fbef79408db054709fa907d8ca2a89601ad9dcd534b7eee2b2ae4907a077",
  "selection-audio/selection-audio.json":"85fc779280840143253508f0ec944af590f2b43edce77fa11523b1209845dba4",
  "selection-audio/select.mp3":"f499d2d504ed60a424d64f44d22dfc104469e8681305a511190f57a8c993e5f5",
  "selection-audio/focus.wav":"2fc458ed237b4945bdc05156028ee430865aad032b144937ed2f642ae4fc9eb0",
  "selection-audio/confirm.wav":"db4e207748972f0c171f00758ca2bafeebebf0cef9300fb2b2c8150055b91694",
});
const failure=()=>Object.freeze({state:"unavailable"});
async function verified(path,mime,max){
  const data=await readWinnerAssetBytes(new URL(path,base),mime,max);
  const expected=pins[path];
  if (!expected||await winnerDigest(data)!==expected)throw new Error("Selection source mismatch");
  return data;
}
const json=async(path)=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await verified(path,"application/json",100000)));
function deepFreeze(value){
  if(value&&typeof value==="object"&&!Object.isFrozen(value)){
    Object.values(value).forEach(deepFreeze);Object.freeze(value);
  }
  return value;
}
export function isVerifiedOriginalSelectionContents(pack){return owned.has(pack);}
async function loadAudio(id,file,mime,rate,channels,frames){
  const data=await verified("selection-audio/"+file,mime,512000);
  const buffer=await new OfflineAudioContext(channels,1,rate).decodeAudioData(data.buffer);
  if(buffer.sampleRate!==rate||buffer.numberOfChannels!==channels||
    (frames!==null&&buffer.length!==frames)||(frames===null&&(buffer.duration<57||buffer.duration>59)))throw new Error("Select audio bounds");
  return [id,buffer];
}
let cueLoad;
export function loadOriginalSelectionCues(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return Promise.resolve(null);
  return cueLoad??=(async()=>{
    const source=await json("selection-audio/selection-audio.json");
    if(source.schema!=="bvn33-selection-audio/v1")throw new Error("Selection cue source mismatch");
    const cues=await Promise.all([
      loadAudio(223,"focus.wav","audio/wav",22050,1,6341),
      loadAudio(224,"confirm.wav","audio/wav",22050,1,13750),
    ]);
    return Object.freeze(Object.fromEntries(cues));
  })().catch(()=>{cueLoad=null;return null;});
}
export async function loadOriginalSelectionContents(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return failure();
  const images=Object.create(null);
  try{
    const [grid,portraits,cues,[,music]]=await Promise.all([
      json("character-select/grid.json"),json("selection-portraits/manifest.json"),loadOriginalSelectionCues(),
      loadAudio("music","select.mp3","audio/mpeg",16000,2,null),
    ]);
    if(grid.schema!=="bvn33-select-grid/v1"||grid.slots.length!==70||
        portraits.schema!=="bvn33-stock-selection-portraits/v1"||!cues)return failure();
    const {boards:{fighter},portraits:tiles}=portraits.layout;
    for(const slot of grid.slots) if(slot.id){
      const face=fighter[slot.id];
      if(!face||face.small!==slot.tile||(face.big??null)!==(slot.panel??null)||
        !tiles.small[face.small]||(face.big&&!tiles.big[face.big]))throw new Error("Portrait/grid registration mismatch");
    }
    for(const [id,w,h] of [["small",817,251],["big",1969,568]]){
      const data=await verified("selection-portraits/"+id+".png","image/png",2000000);
      images[id]=await createImageBitmap(new Blob([data],{type:"image/png"}));
      if(images[id].width!==w||images[id].height!==h)throw new Error("Portrait atlas changed");
    }
    const pack=Object.freeze({state:"verified",grid:deepFreeze(grid),portraits:deepFreeze(portraits.layout),
      images:Object.freeze(images),audio:Object.freeze({music,...cues})});
    owned.add(pack);return pack;
  }catch{
    for(const img of Object.values(images))img.close();
    return failure();
  }
}
