// The pin covers every source frame, original device-text slot and chunk row.
// Keep at most the currently needed decoded images; the full decoded timeline is ~2 GB.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {STOCK_KEY_ACTIONS} from "./stock-player-key-config.mjs";
export const ORIGINAL_ARCADE_TUTORIAL_MANIFEST="31043de684f5739af3a375be98e9c38f86773679ed514c23555d7e213d194a34";
const base=new URL("../assets/stock-arcade-tutorial/",import.meta.url);
const owned=new WeakSet(),hash=/^[a-f0-9]{64}$/;
export const isVerifiedOriginalArcadeTutorial=x=>owned.has(x);
const json=bytes=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
function check(m){
  if(m.schema!=="bvn33-arcade-tutorial/v1"||m.sourceBinary!=="e3c81c3c01a7d7bfecdc9c2c974a91aed0d0667c6d318ff69467fd3e24bc6bbe"||
    m.sourceSymbol!==450||m.sourceFrames!==1223||m.playStart!==2||m.skipFrame!==1199||m.completeFrame!==1211||m.fps!==30||m.inputDelayMs!==1000||
    m.width!==801||m.height!==601||m.drawX!==-.2||m.drawY!==-.8||JSON.stringify(m.skipHitRect)!=="[711.95,12,77,37]")throw Error("tutorial identity");
  if(m.keys.length!==10||new Set(m.keys.map(k=>k.key)).size!==10||!m.keys.every(k=>STOCK_KEY_ACTIONS.includes(k.key)&&typeof k.initial==="string"&&
    [k.x,k.y,k.scale,k.height,...k.bounds].every(Number.isFinite)&&k.scale>0&&k.height===14&&k.bounds.length===4))throw Error("tutorial keys");
  if(m.frames.length!==1210||m.images.length!==1092||m.chunks.length!==69)throw Error("tutorial lengths");
  let n=0;for(const [i,c] of m.chunks.entries()){
    if(c.name!=="frames-"+String(i).padStart(3,"0")+".json"||!hash.test(c.sha256)||!Number.isInteger(c.bytes)||c.bytes<1||c.bytes>4000000||c.count!==Math.min(16,m.images.length-n))throw Error("chunk row");
    for(let j=0;j<c.count;j++){const r=m.images[n++];if(r.chunk!==i||r.offset!==j||!hash.test(r.sha256)||!hash.test(r.rgbaSha256))throw Error("frame row");}
  }
  if(m.frames.some(i=>!Number.isInteger(i)||!m.images[i])||new Set(m.frames).size!==m.images.length)throw Error("frame sequence");
  for(const r of [...m.keys,...m.images,...m.chunks]){if(r.bounds)Object.freeze(r.bounds);Object.freeze(r);}
  for(const a of [m.keys,m.images,m.chunks,m.frames,m.skipHitRect])Object.freeze(a);return Object.freeze(m);
}
export async function loadOriginalArcadeTutorial(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  const owner=new AbortController(),signal=owner.signal;
  const chunks=new Map(),chunkLoads=new Map(),images=new Map(),loads=new Map();let desired=new Set(),activeChunks=new Set();
  function wipe(){owner.abort();for(const b of images.values())b.close();images.clear();chunks.clear();}
  try{
    const raw=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",500000,{signal});
    if(await winnerDigest(raw)!==ORIGINAL_ARCADE_TUTORIAL_MANIFEST)throw Error("tutorial manifest");
    const m=check(json(raw));
    async function chunk(i){
      if(chunks.has(i))return chunks.get(i);if(chunkLoads.has(i))return chunkLoads.get(i);
      const p=(async()=>{
        const r=m.chunks[i],data=await readWinnerAssetBytes(new URL(r.name,base),"application/json",r.bytes,{signal});
        if(data.length!==r.bytes||await winnerDigest(data)!==r.sha256)throw Error("tutorial chunk digest");
        const cells=json(data).images;if(!Array.isArray(cells)||cells.length!==r.count||cells.some(s=>typeof s!=="string"))throw Error("tutorial chunk cells");
        if(!signal.aborted&&activeChunks.has(i))chunks.set(i,cells);return cells;
      })().finally(()=>chunkLoads.delete(i));chunkLoads.set(i,p);return p;
    }
    function keep(frames){
      desired=new Set(frames.map(f=>m.frames[f-2]).filter(i=>i!==undefined));activeChunks=new Set([...desired].map(i=>m.images[i].chunk));
      for(const [i,b] of images)if(!desired.has(i)){b.close();images.delete(i);}
      for(const i of chunks.keys())if(!activeChunks.has(i))chunks.delete(i);
    }
    function request(f){
      const i=m.frames[f-2];if(signal.aborted||i===undefined||!desired.has(i))return Promise.resolve(null);
      if(images.has(i))return Promise.resolve(images.get(i));if(loads.has(i))return loads.get(i);
      const p=(async()=>{
        const r=m.images[i],cells=await chunk(r.chunk),bytes=Uint8Array.from(atob(cells[r.offset]),s=>s.charCodeAt(0));
        if(await winnerDigest(bytes)!==r.sha256)throw Error("tutorial image digest");
        const b=await createImageBitmap(new Blob([bytes],{type:"image/webp"}));
        if(signal.aborted||!desired.has(i)||b.width!==m.width||b.height!==m.height){b.close();return null;}
        images.set(i,b);return b;
      })().catch(()=>null).finally(()=>loads.delete(i));loads.set(i,p);return p;
    }
    const pack=Object.freeze({layout:m,frame:f=>images.get(m.frames[f-2])??null,keep,request,dispose(){if(owned.delete(pack))wipe();}});
    keep([2]);if(!await request(2)){wipe();return null;}owned.add(pack);return pack;
  }catch{wipe();return null;}
}
