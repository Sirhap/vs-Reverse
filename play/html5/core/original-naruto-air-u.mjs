// #737 current airborne U F108–126, with original indexed cels, retained
// dive marker, source full #84 cue and red ShadowEffectView color offsets.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
const root=new URL("../assets/naruto-air-u/",import.meta.url),pin="e976b37773f18cddbbf4920e13461e1946b39aaaf31eb0aa6094b883fac85079",live=new WeakSet(),f=Object.freeze;
export const isOriginalNarutoAirU=pack=>live.has(pack);
export async function loadOriginalNarutoAirU({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext||!globalThis.createImageBitmap)return null;
 async function read(file,mime,max,hash){const b=await readWinnerAssetBytes(new URL(file,root),mime,max,{signal});if(await winnerDigest(b)!==hash)throw Error("Unexpected original Naruto air U resource");return b;}
 let image,shadow;
 try{
  const raw=await read("manifest.json","application/json",8192,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
  const png=await read("move.png","image/png",8192,m.atlas.sha256);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==m.atlas.width||image.height!==m.atlas.height)throw Error("Wrong original Air U actor");
  const a=m.sound,bytes=await read(a.file,"audio/wav",44+2*a.samples*a.channels,a.sha256),sound=await new OfflineAudioContext(a.channels,1,a.rate).decodeAudioData(bytes.buffer);
  if(sound.sampleRate!==a.rate||sound.length!==a.samples||sound.numberOfChannels!==a.channels||signal?.aborted)throw Error("Wrong original #84 cue");
  shadow=new OffscreenCanvas(image.width,image.height);const c=shadow.getContext("2d",{willReadFrequently:true});c.drawImage(image,0,0);
  const pixels=c.getImageData(0,0,image.width,image.height);pixels.data.set(tintStockGroundDashShadowPixels(pixels.data,[255,0,0]));c.putImageData(pixels,0,0);
  const [sx,,,sy,dx,dy]=m.source.outer,marker=([a,,,d,x,y])=>f({x:(dx+x*sx/65536)/20,y:(dy+y*sy/65536)/20,width:1319*a*sx/(65536**2*20),height:810*d*sy/(65536**2*20)});
  const body=marker(m.marker.body),hit=f({vo:f({id:"tz",...m.hitVO}),rect:marker(m.marker.tz)}),frames=m.frames.map(c=>f({...c,body,hit:c.hit?hit:null}));
  const pack=f({image,body,sound,frame:n=>live.has(pack)?frames[n-108]??null:null,
   draw(ctx,n,x,y,facing,{shadowed=false}={}){const c=pack.frame(n);if(!c||![1,-1].includes(facing)||shadowed&&(n<108||n>120))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(shadowed?shadow:image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;},
   dispose(){if(live.delete(pack)){image.close();shadow.width=0;shadow.height=0;}}
  });live.add(pack);return pack;
 }catch{image?.close();if(shadow){shadow.width=0;shadow.height=0;}return null;}
}

// Common original heavy-floor #280/#246 and #19 audio. These are source
// EffectCtrl.hitFloor(2) assets, not the ordinary bounce/low-floor substitute.
import {loadOriginalRukiaAirUFloorEffects,isVerifiedOriginalRukiaAirUFloorEffects} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {loadOriginalStockHeavyFloorAudio,isOriginalStockHeavyFloorAudio} from "./original-stock-rukia-air-u-contact-audio.mjs";
const floorOwners=new WeakSet();
export const isOriginalNarutoAirUFloor=p=>floorOwners.has(p);
export async function loadOriginalNarutoAirUFloor({signal}={}){
 if(signal?.aborted)return null;
 const [floor,audio]=await Promise.all([loadOriginalRukiaAirUFloorEffects(),loadOriginalStockHeavyFloorAudio()]);
 if(signal?.aborted||!isVerifiedOriginalRukiaAirUFloorEffects(floor)||!isOriginalStockHeavyFloorAudio(audio)){floor?.dispose();return null;}
 const p=f({floor,audio,dispose(){if(floorOwners.delete(p))floor.dispose();}});floorOwners.add(p);return p;
}
