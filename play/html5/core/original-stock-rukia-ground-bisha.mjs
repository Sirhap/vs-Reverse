// Rukia first form #499. Graphics and sounds only. Does not enable an input or attack.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/",import.meta.url),owned=new WeakSet();
const source="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a";
const dir="stock-rukia-ground-bisha/",audio="stock-rukia-ground-bisha-audio/";
const manifest="c014e69ededd031af221183e8a3f9782c814fbdb1407456b7cf40d68034f44cc";
const audioManifest="128a1e591b10baf61db71d92094c7bf6a649e5f1e0dfb669bc158c36166d67c8";
const readJson=b=>JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(b));
export const isOriginalStockRukiaGroundBisha=pack=>owned.has(pack);
export async function loadOriginalStockRukiaGroundBisha({signal}={}){
  if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
  const images=[],cells=new Map(),voices=new Map();
  const clear=()=>{for(const b of images)b.close();images.length=0;cells.clear();voices.clear();};
  try{
    const read=async(path,mime,max,pin)=>{
      const bytes=await readWinnerAssetBytes(new URL(path,root),mime,max,{signal});
      if(await winnerDigest(bytes)!==pin)throw Error("ground bisha asset digest");
      return bytes;
    };
    const art=readJson(await read(dir+"manifest.json","application/json",8000,manifest));
    const snd=readJson(await read(audio+"manifest.json","application/json",5000,audioManifest));
    if(art.schema!=="bvn33-stock-rukia-ground-bisha/v1"||snd.schema!=="bvn33-stock-rukia-ground-bisha-audio/v1"||
      [art,snd].some(m=>m.source!==source||m.actor!==499||m.outerFrame!==2)||art.label!=="必杀"||
      art.first!==543||art.last!==625||art.idleCallback!==626||art.frames.length!==83||art.cells.length!==17||art.face.symbol!==2)throw Error("ground bisha source");
    for(const [row,path,w,h] of [[art.art,"rukia.png",258,2568],[art.face,"face.png",169,120]]){
      if(row.file!==path||row.width!==w||row.height!==h)throw Error("picture identity");
      const b=await createImageBitmap(new Blob([await read(dir+path,"image/png",65000,row.sha256)],{type:"image/png"}));
      images.push(b);if(b.width!==w||b.height!==h)throw Error("picture dimensions");
    }
    for(const [i,c] of art.cells.entries()){
      if(![c.sx,c.sy,c.sw,c.sh].every(Number.isInteger)||c.sw<=0||c.sh<=0||c.sx<0||c.sy<0||
        c.sx+c.sw>art.art.width||c.sy+c.sh>art.art.height||![c.x,c.y].every(Number.isFinite))throw Error("source crop");
      Object.freeze(c.placementTwips);Object.freeze(c);
    }
    for(const [i,j] of art.frames.entries()){
      if(!Number.isInteger(j)||!art.cells[j])throw Error("source frame");
      cells.set(543+i,art.cells[j]);
    }
    // #8 is from shared effect.swf, not the same-number fighter sound. #82
    // carries the same original 2800 44.1kHz-unit in-point as neutral U.
    const rows=[...snd.rows.map(r=>({...r,path:audio+r.name})),
      {sound:8,path:"kon-audio/kon-bisha.wav",rate:11025,channels:1,count:13248,bytes:26540,sha256:"3fd08b8a398f8410854e3c17ed530a8afda10b30e484e2ad4e5eaeb18e502740"},
      {sound:82,path:"stock-rukia-ground-u-audio/rukia-ground-u-82.wav",rate:22050,channels:1,count:11291,bytes:22626,sha256:"9f6dcd62d315028b4e558977da98f9ef6214505b474fe3de069b331b8fefc674"}];
    for(const r of rows){
      const b=await read(r.path,"audio/wav",r.bytes,r.sha256),decoded=await new OfflineAudioContext(1,1,r.rate).decodeAudioData(b.buffer);
      if(decoded.length!==r.count||decoded.numberOfChannels!==r.channels||decoded.sampleRate!==r.rate)throw Error("PCM format");
      voices.set(r.sound,decoded);
    }
    if(signal?.aborted)throw Error("aborted");
    const pack=Object.freeze({image:images[0],face:images[1],find:f=>cells.get(f),sound:id=>voices.get(id),dispose(){if(owned.delete(pack))clear();}});
    owned.add(pack);return pack;
  }catch{clear();return null;}
}
