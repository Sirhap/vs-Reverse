import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root=new URL("../assets/stock-ground-dash-fx/",import.meta.url);
const airRoot=new URL("../assets/stock-air-dash-fx/",import.meta.url);
const airManifestPin="c815bb116a5655e17f5c54459d998d83275e65afc566d248c024cf1e766b9b7d";
const manifestPin="53eb8fd0868a5b9878abe03b5cf6dd3f820586cacd6522057f3760456ac64a69";
const pcmHash="5505d0d645b40478393b9cbe88e4b0479a5fcae63ba1e08c1df097c9184d1766";
const effectSha="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc";
const owned=new WeakSet(),airFramesByPack=new WeakMap();
export const isOriginalAirDashClip=pack=>airFramesByPack.has(pack);
export const STOCK_GROUND_DASH_CUE=Object.freeze({frame:35,effectId:386,soundId:18});
export const STOCK_AIR_DASH_CUE=Object.freeze({frame:35,effectId:365,soundId:18});
export const isVerifiedStockGroundDashFx=pack=>owned.has(pack);
export const stockGroundDashSourceFrame=age=>Number.isSafeInteger(age)&&age>=0&&age<19?Math.max(1,age):null;

export const stockAirDashSourceFrame=age=>Number.isSafeInteger(age)&&age>=0&&age<21?Math.max(1,age):null;

async function checked(name,mime,max,hash,base=root,signal){
  const bytes=await readWinnerAssetBytes(new URL(name,base),mime,max,{signal});
  if(bytes.length>max||await winnerDigest(bytes)!==hash)throw new Error("Original dash asset digest");
  return bytes;
}

// The fighter-triggered dash effect needs only this ground clip. It is not
// a full movement or airborne-dash capability.
export async function loadOriginalGroundDashClip({signal}={}){
  if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.OfflineAudioContext)return null;
  let image;
  try{
    const bytes=await checked("manifest.json","application/json",12000,manifestPin,root,signal);
    const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    const e=m.effect,a=m.art,s=m.sound;
    if(m.schema!=="bvn33-stock-ground-dash-fx/v1"||m.sourceSha256!==effectSha||e.id!==386||
       e.first!==1||e.last!==18||e.removeBefore!==19||e.sourceFrames!==20||
       e.cache?.length!==18||!e.cache.every((index,i)=>index===Math.floor(i/2))||
       a.file!=="dust.png"||a.cells?.length!==9||!a.cells.every((c,i)=>
         c.sourceFrame===2*i+1&&c.shapeId===367+2*i&&[c.x,c.y].every(Number.isFinite)&&
         [c.sx,c.sy,c.width,c.height].every(Number.isSafeInteger)&&c.sx>=0&&c.sy>=0&&c.width>0&&c.height>0&&
         c.sx+c.width<=a.width&&c.sy+c.height<=a.height)||
       s.id!==18||s.file!=="dash.wav"||s.channels!==1||s.sampleRate!==22050||s.pcmFrames!==17952||
       s.seekSamples!==1671||s.byteLength!==35948||s.sha256!==pcmHash)return null;
    const [png,wav]=await Promise.all([checked(a.file,"image/png",a.byteLength,a.sha256,root,signal),
      checked(s.file,"audio/wav",s.byteLength,pcmHash,root,signal)]);
    if(png.length!==a.byteLength||wav.length!==s.byteLength)return null;
    image=await createImageBitmap(new Blob([png],{type:"image/png"}));
    if(image.width!==a.width||image.height!==a.height)throw new Error("Original dash atlas dimensions");
    const sound=await new OfflineAudioContext(1,1,22050).decodeAudioData(wav.buffer);
    if(sound.sampleRate!==22050||sound.numberOfChannels!==1||sound.length!==17952)throw new Error("Original dash PCM dimensions");
    if(signal?.aborted)throw new Error("Cancelled dash load");
    const frames=Object.freeze(e.cache.map(i=>Object.freeze(a.cells[i])));
    let live=true;
    return Object.freeze({image,frames,audio:Object.freeze({18:sound}),manifest:manifestPin,
      read(age){
        const frame=stockGroundDashSourceFrame(age);
        return live&&frame?{frame,cell:frames[frame-1],image}:null;
      },
      dispose(){if(live){live=false;image.close();}},
    });
  }catch{image?.close();return null;}
}

// Standalone #365 art. The fighter already owns #18 via the ground clip;
// never fetch or decode the sound again for an airborne launch.
export async function loadOriginalAirDashClip({signal}={}){
  if(signal?.aborted||airRoot.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
  let airImage;
  try{
    const airBytes=await checked("manifest.json","application/json",4800,airManifestPin,airRoot,signal);
    const air=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(airBytes));
    const atlas=air.art;
    if(air.schema!=="bvn33-stock-air-dash-fx/v1"||air.sourceSha256!==effectSha||air.symbol!==365||
       air.sound!==18||air.sourceFrames!==22||air.removeBefore!==21||atlas.file!=="air.png"||
       atlas.cells.length!==13||atlas.cells.some((c,i)=>c.sourceFrame!==(i<7?i+1:i*2-5)||
         c.shapeId!==338+i*2||c.sx<0||c.sy<0||c.width<=0||c.height<=0||
         c.sx+c.width>atlas.width||c.sy+c.height>atlas.height))throw new Error("Original air dash frames");
    const airPng=await checked(atlas.file,"image/png",atlas.byteLength,atlas.sha256,airRoot,signal);
    airImage=await createImageBitmap(new Blob([airPng],{type:"image/png"}));
    if(signal?.aborted||airImage.width!==atlas.width||airImage.height!==atlas.height)throw new Error("Original air dash atlas dimensions");
    const airFrames=Object.freeze(Array.from({length:20},(_,i)=>Object.freeze(atlas.cells[i<6?i:6+Math.floor((i-6)/2)])));
    const clip=Object.freeze({image:airImage,
      read(age){const frame=stockAirDashSourceFrame(age);return frame&&airFramesByPack.has(clip)?{frame,cell:airFrames[frame-1],image:airImage}:null;},
      dispose(){if(airFramesByPack.delete(clip))airImage.close();}});
    airFramesByPack.set(clip,airFrames);return clip;
  }catch{airImage?.close();return null;}
}

export async function loadOriginalStockGroundDashFx(){
  const ground=await loadOriginalGroundDashClip();
  if(!ground)return null;
  const air=await loadOriginalAirDashClip();
  if(!air){ground.dispose();return null;}
  const pack=Object.freeze({image:ground.image,frames:ground.frames,airImage:air.image,airFrames:airFramesByPack.get(air),
    audio:ground.audio,manifest:manifestPin,
    dispose(){if(owned.delete(pack)){ground.dispose();air.dispose();}}});
  owned.add(pack);return pack;
}

// Host admits the authentic F35 receipt and independently owns the gesture
// unlocking its existing sound bus. Dust uses the effect animation callback,
// before actor/world updates and even on held hitstop walls.
export function createStockGroundDashFx(pack,{playSound,acceptLaunch}={}){
  if(!owned.has(pack)||typeof playSound!=="function"||typeof acceptLaunch!=="function")
    throw new TypeError("Original dash pack and launch receipt admission required");
  const frameOf=e=>e.airborne?stockAirDashSourceFrame(e.age):stockGroundDashSourceFrame(e.age);
  let dust=[];
  const consumed=new WeakSet();
  return Object.freeze({
    begin(event){
      if(!owned.has(pack)||event?.type!=="dash-launch"||event.frame!==35||
         ![event.x,event.y].every(Number.isFinite)||![1,-1].includes(event.facing)||
         consumed.has(event)||acceptLaunch(event)!==true)return false;
      consumed.add(event);
      dust.push({age:0,x:event.x,y:event.y,facing:event.facing,airborne:event.airborne===true});
      playSound(18);
      return true;
    },
    advance(animation){
      if(animation===true)dust=dust.filter(e=>{e.age++;return frameOf(e)!==null;});
    },
    draw(ctx){
      if(!owned.has(pack))return false;
      for(const e of dust){
        const f=(e.airborne?pack.airFrames:pack.frames)[frameOf(e)-1];
        ctx.save();
        try{
          ctx.globalCompositeOperation="source-over";
          ctx.imageSmoothingEnabled=false;
          ctx.translate(e.x,e.y);ctx.scale(e.facing,1);
          ctx.drawImage(e.airborne?pack.airImage:pack.image,f.sx,f.sy,f.width,f.height,f.x,f.y,f.width,f.height);
        }finally{ctx.restore();}
      }
      return true;
    },
    read:()=>Object.freeze(dust.map(e=>Object.freeze({...e,symbol:e.airborne?365:386,sourceFrame:frameOf(e)}))),
    clear(){dust=[];},
  });
}
