// Original sasuke_xz #602; separate layered source, not base Sasuke #548 or old form.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/",import.meta.url),owned=new WeakMap(),pins=Object.freeze({
 "throw2":"9a69dc0bedce6c3974668327e4c553aae5f449ea96b29e1d0d35995ad937a928",
 "throw1":"bb0b10643f5ce9ef226388d62a5fbd0bac4052d46e6b3e107649a7d0e6966eee",
 "super-bisha":"1fe9800da7e21970939ad0d320cb66e6cb28ad98bdcc96b136a40c349ccbc8ff",
 "upper-bisha":"2fb9aa953aba07c49e0771077bb771a36841b5a4abceed31987267137be5de33",
 "ground-bisha":"b522de1407774d6b02172cfd65c72cb73b18f85fc7f3b4f3c0711920fa7a68ea",
 "up-j":"35d60893c89c98039755cfc21972a9af9a5823aa6067fc0fbd6f4170e5c29d55",
 "down-j-end":"367c173a29f06f84569c6e4ad46068be6ee61c469badb88324ce86c953f6561e",
 "down-j-start":"65cdb6b0a85ac9b84c41f970a6fe3e7437b8fdd10a563ddcd2c23345caf80775",
 "up-u":"ff4fab3171a01cc593980a14ce7d25e5c0c293f4fb0de9c0910749cac454d343",
 "down-u":"8011337f0985ca6a72dd881a18216037b5a2e12f6d247c27f2a971dd19920801",
 "ground-u":"248ee126bbbd64f0223a40f9cee752823014c893a0fccbd27c27eb7080ffc2cf",
 "air-bisha":"f98499581d0b647d30729ab3b0aada5de87fd90d16131b81882b4da9b4f3f1db",
 "air-u":"261455b2352d81ab50f10c38f333d213cfe34e684b3efee10965f5acfb00a1cd",
 "air-j":"21fea191001d08fc0315f6138aca2418ac96070155d78fc102d1a392fb9d5392",
 motion:"8f31aef3ecfc632f558fd8dbb831ce0ae4d481b47a0e960d397e0964ca79ff7b",
 j1:"ff3c39d839ad6e164257fa93a13ff8f402739778e393406408475a0e5d5cba59",
 chain:"72a5eb6e8c4f3033b30bed5b6ea207139eb4c323cfe899f710abdd93d609a016",
 j5:"fa70b3365ac0e0aeac5404f00071f2fb12b4acfbb6895e30e876ea2a9ebab085",
 j4:"2c74154893f509d84327ac4bbbd165e71bc3a944f5bbf1125f884a20be220dce",
 encounter:"2cc4fb6ee4d7a58b76d2ff39bdf93f7237b23e018f6b7b5669f94d195753394b"});
const deepFreeze=v=>{if(v&&typeof v==="object"){for(const child of Object.values(v))deepFreeze(child);Object.freeze(v);}return v;};
async function load(group,{signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||!globalThis.OfflineAudioContext)return null;
 const dir="stock-sasuke-xz-"+group+"/",images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 async function bytes(path,mime,hash,max=300000){const b=await readWinnerAssetBytes(new URL(dir+path,root),mime,max,{signal});if(await winnerDigest(b)!==hash)throw Error("Susanoo digest");return b;}
 try{
  const m=deepFreeze(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",pins[group],64000))));
  if(m.schema!=="sasuke_xz-"+group+"/v1"||m.actor!==602||m.source!=="3ef0a63e67b47b1ed8bfe469c06ecd6959fab589795fc7a99a7d53d502cebb94")throw Error("wrong Susanoo form");
  if(group==="j5"&&(m.birth?.join()!=="320,166,327,-672"||m.removeAt!==18||Object.keys(m.rows).length!==24||Object.keys(m.detached).length!==19))throw Error("wrong J5 authoring");
  if(group==="throw2"&&(Object.keys(m.rows).length!==36||m.rows[778]?.label!=="摔2"||!m.rows[779]?.throwCatch||!m.rows[797]?.throwHit||m.audio[787]?.out44!==53525||m.audio[787]?.envelopePoints?.length!==4))throw Error("wrong original throw2");
  if(group==="throw1"&&(Object.keys(m.rows).length!==16||m.rows[749]?.label!=="摔1"||!m.rows[750]?.throwCatch||!m.rows[757]?.throwHit||m.children[12]?.length!==8))throw Error("wrong original throw1");
  if(group==="super-bisha"&&(Object.keys(m.rows).length!==130||m.rows[1155]?.label!=="超必杀"||!m.rows[1219]?.superHits?.cbs1atm||!m.rows[1224]?.superHits?.cbs2atm||!m.rows[1227]?.superHits?.cbs3atm||!m.rows[1257]?.superHits?.cbsatm||m.faces.face2?.source!==2||m.audio["1204:2"]?.id!==440))throw Error("wrong original super I");
  if(group==="upper-bisha"&&(Object.keys(m.rows).length!==72||m.rows[944]?.label!=="上必杀"||m.rows[947]?.label!=="上必杀1"||m.birth?.join()!=="978,382,1071,432"||m.removeAt!==87||Object.keys(m.detached).length!==88||m.detachedColorAdd?.join()!=="-100,-100,-100,0"||m.faces.face2?.source!==2))throw Error("wrong original upper I");
  if(group==="ground-bisha"&&(Object.keys(m.rows).length!==58||m.rows[833]?.label!=="必杀"||m.birth?.join()!=="865,319,240,409"||m.rawPlacementScale!==48815||m.removeAt!==44||Object.keys(m.detached).length!==45||m.detached[25]?.label!=="hit"||m.faces.face1?.source!==3))throw Error("wrong original neutral I");
  if(group==="up-j"&&(Object.keys(m.rows).length!==37||m.rows[474]?.label!=="砍技2"||m.rows[477]?.paint.length!==0||m.rows[480]?.filter?.rgbaSha256!=="c123db3056b73f12a36fce588684e896155f2edcba12f8febe84147af9238a34"||m.birth?.join()!=="485,233,1014,807"||m.removeAt!==34||Object.keys(m.detached).length!==35))throw Error("wrong W+J source");
  if(group==="down-j-end"&&(Object.keys(m.rows).length!==24||m.rows[417]?.label!=="砍技12"||m.birth?.join()!=="422,202,1680,398"||m.removeAt!==28||Object.keys(m.detached).length!==29||m.audio[418]?.in44!==41607))throw Error("wrong 砍技12 source");
  if(group==="down-j-start"&&(Object.keys(m.rows).length!==46||m.rows[359]?.label!=="砍技1"||m.rows[363]?.label!=="砍技1x"||m.rows[388]?.label!=="砍技11"||!m.rows[363]?.checker||m.rows[363]?.hit||m.rows[390]?.hit==null))throw Error("wrong S+J source");
  if(group==="up-u"&&(Object.keys(m.rows).length!==33||m.rows[700]?.label!=="招30"||m.rows[701]?.label!=="招3"||m.birth?.join()!=="707,289,442,408"||m.removeAt!==24||Object.keys(m.detached).length!==25))throw Error("wrong W+U source");
  if(group==="down-u"&&(Object.keys(m.rows).length!==71||m.rows[596]?.label!=="招2"||m.rows[603]?.label!=="招20"||m.rows[629]?.label!=="招21"||m.rows[610]?.hitId!=="zh2"||m.rows[631]?.hitId!=="zh21"||m.rows[644]?.hitId!=="zh22"))throw Error("wrong S+U source");
  if(group==="ground-u"&&(Object.keys(m.rows).length!==26||m.rows[539]?.label!=="招1"||m.birth?.join()!=="544,253,500,409"||m.removeAt!==66||m.missRemoveAt!==37||m.hitFrame!==38||m.detached?.[38]?.label!=="hit"||Object.keys(m.detached).length!==66))throw Error("wrong ground U source");
  if(group==="air-bisha"&&(Object.keys(m.rows).length!==56||m.rows[1065]?.label!=="空中必杀"||m.rows[1087]?.body==null||m.rows[1089]?.hit==null||m.rows[1097]?.hit!=null||m.rows[1086]?.body!=null||Object.keys(m.faces).length!==0))throw Error("wrong air bisha source");
  if(group==="air-u"&&(Object.keys(m.rows).length!==51||m.rows[98]?.label!=="跳招"||m.rows[112]?.label!=="跳招loop"||m.rows[139]?.label!=="跳招2"||m.children[101]?.length!==17||m.children[101][16]!==null))throw Error("wrong air U source");
  if(group==="air-j"&&(Object.keys(m.rows).length!==16||m.audio[75]?.in44!==2800))throw Error("wrong source air J authoring");
  if(group==="j4"&&(m.sharedSounds?.[277]!==73||Object.keys(m.rows).length!==27))throw Error("wrong J4 authoring");
  if(group==="chain"&&(m.sharedSounds?.[207]!==105||Object.keys(m.rows).length!==43))throw Error("wrong source chain authoring");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const i=await createImageBitmap(new Blob([await bytes(p.path,"image/png",p.sha256,group==="super-bisha"&&key==="actor"?1300000:(group==="down-u"||group==="upper-bisha")&&key==="actor"?550000:300000)],{type:"image/png"}));images.set(key,i);
   if(i.width!==p.width||i.height!==p.height)throw Error("source dimensions");
  }
  if(group==="air-u"||group==="air-bisha"||group==="ground-u"||group==="super-bisha"){
   // Source #101 has zero RGB multipliers and unchanged alpha. Keep its raw
   // signed leaves, derive the tint from them (never another effect sprite).
   const image=images.get("actor"),canvas=new OffscreenCanvas(image.width,image.height),ctx=canvas.getContext("2d");
   ctx.drawImage(image,0,0);ctx.globalCompositeOperation="source-in";ctx.fillStyle="#000";ctx.fillRect(0,0,image.width,image.height);
   images.set("black",await createImageBitmap(canvas));
  }
  if(group==="down-j-start"){
   const image=images.get("actor"),canvas=new OffscreenCanvas(image.width,image.height),ctx=canvas.getContext("2d",{willReadFrequently:true});
   ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,image.width,image.height);
   for(let i=0;i<pixels.data.length;i+=4)if(pixels.data[i+3]){pixels.data[i]+=110;pixels.data[i+1]-=50;pixels.data[i+2]+=255;}
   ctx.putImageData(pixels,0,0);images.set("downJShadow",await createImageBitmap(canvas));
  }
  for(const [f,p] of Object.entries(m.audio)){
   const data=await bytes(p.path,"audio/wav",p.sha256,44+p.count*2),b=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(data.buffer);
   if(b.numberOfChannels!==1||b.sampleRate!==p.hz||b.length!==p.count)throw Error("source sound");
   const key=f==="voice"||group==="super-bisha"&&f==="1204:2"?f:Number(f);
   if(p.in44!==undefined){
    const skip=p.in44*p.hz/44100;if(skip<=0||skip>=p.count||p.envelope)throw Error("source start-sound in point");
    if(!Number.isInteger(skip)){
     // SWF inPoint in 44.1 kHz samples, not rounded to a 11.025 kHz source index.
     if(group!=="down-j-end"||p.id!==185||p.in44!==41607||p.hz!==11025||p.count!==28224)throw Error("unknown source fractional in point");
     const mixed=new OfflineAudioContext(1,p.count*4-p.in44,44100),source=mixed.createBufferSource();source.buffer=b;source.connect(mixed.destination);source.start(0,p.in44/44100);sounds.set(key,await mixed.startRendering());
    }else{const trimmed=new AudioBuffer({numberOfChannels:1,sampleRate:p.hz,length:p.count-skip});trimmed.copyToChannel(b.getChannelData(0).subarray(skip),0);sounds.set(key,trimmed);}
   }else if(p.envelopePoints){
    // Exact SWF StartSound #185 uses 44.1kHz positions, stereo gain ramps
    // and a fractional native-sample outPoint. Never round to 11025Hz.
    if(group!=="throw2"||p.id!==185||p.hz!==11025||p.count!==28224||p.out44!==53525||JSON.stringify(p.envelopePoints)!=="[[0,32768,32768],[32603,32272,32768],[32703,32272,32768],[53920,0,0]]")throw Error("unknown source envelope");
    const mixed=new OfflineAudioContext(2,p.out44,44100),source=mixed.createBufferSource(),merger=mixed.createChannelMerger(2);source.buffer=b;
    for(let channel=0;channel<2;channel++){const gain=mixed.createGain();source.connect(gain);gain.connect(merger,0,channel);
     p.envelopePoints.forEach(([position,left,right],i)=>{const value=(channel?right:left)/32768,time=position/44100;if(i===0)gain.gain.setValueAtTime(value,time);else gain.gain.linearRampToValueAtTime(value,time);});}
    merger.connect(mixed.destination);source.start();sounds.set(key,await mixed.startRendering());
   }else if(p.envelope){
    const stereo=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.out44===undefined?p.count:p.out44*p.hz/44100}),input=b.getChannelData(0);
    for(const [i,level] of p.envelope.entries()){const dest=stereo.getChannelData(i);for(let n=0;n<dest.length;n++)dest[n]=input[n]*level/32768;}
    sounds.set(key,stereo);
   }else sounds.set(key,b);
  }
  signal?.throwIfAborted();
  const [oa,,,od,ox,oy]=m.outer,valid=(x,y,facing)=>[x,y].every(Number.isFinite)&&[1,-1].includes(facing);
  const row=f=>owned.has(pack)&&Number.isInteger(f)?m.rows[f]??null:null;
  const box=(field,f,x,y,facing)=>{
   const b=field.startsWith("super:")?row(f)?.superHits?.[field.slice(6)]:row(f)?.[field];if(!b||!valid(x,y,facing))return null;
   // Flash getBounds() encloses all four transformed #5 corners, including
   // the almost-quarter-turn tzatm source matrices. Do not swap axes or use
   // the visual sprite dimensions as its hit region.
   const [a,skewY,skewX,d,dx,dy]=b;
   const xs=[0,a*1319,skewX*810,a*1319+skewX*810],ys=[0,skewY*1319,d*810,skewY*1319+d*810];
   const left=(ox+oa*(dx+Math.min(...xs)/65536)/65536)/20,top=(oy+od*(dy+Math.min(...ys)/65536)/65536)/20;
   const width=oa*(Math.max(...xs)-Math.min(...xs))/(65536**2*20),height=od*(Math.max(...ys)-Math.min(...ys))/(65536**2*20);
   return {x:x+(facing===1?left:-left-width),y:y+top,width,height};
  };
  const pack=Object.freeze({row,face:r=>owned.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,
   sound:f=>owned.has(pack)?sounds.get(f)??null:null,
   voice:role=>owned.has(pack)&&["hurt","hurtFly","die"].includes(role)?sounds.get("voice")??null:null,
   bodyArea:(f,x,y,d)=>box("body",f,x,y,d),throwArea:(f,x,y,d,kind)=>kind==="catch"||kind==="finish"?box(kind==="catch"?"throwCatch":"throwHit",f,x,y,d):null,checkerArea:(f,x,y,d)=>box("checker",f,x,y,d),attackArea:(f,x,y,d)=>box("hit",f,x,y,d),
   superBishaArea:(f,x,y,d,name)=>["cbs1atm","cbs2atm","cbs3atm","cbsatm"].includes(name)?box("super:"+name,f,x,y,d):null,
   detachedAttackArea(f,x,y,d,name){
    const r=owned.has(pack)&&m.detached?.[f],mtx=["ground-u","up-u","down-j-end","up-j","ground-bisha","upper-bisha"].includes(group)?r?.hits?.[name]:r?.hit;if(!mtx||!valid(x,y,d))return null;
    const [a,b,c,e,dx,dy]=mtx,xs=[0,a*1319,c*810,a*1319+c*810],ys=[0,b*1319,e*810,b*1319+e*810];
    const left=(dx+Math.min(...xs)/65536)/20,top=(dy+Math.min(...ys)/65536)/20,width=(Math.max(...xs)-Math.min(...xs))/(65536*20),height=(Math.max(...ys)-Math.min(...ys))/(65536*20);
    return {x:x+(d===1?left:-left-width),y:y+top,width,height};
   },
   detachedRow:f=>owned.has(pack)&&["ground-u","up-u","down-j-end","up-j","ground-bisha","upper-bisha"].includes(group)?m.detached?.[f]??null:null,
   drawDetached(ctx,f,x,y,d){
    const row=owned.has(pack)&&m.detached?.[f],image=images.get("actor");if(!row||f>=m.removeAt||!image||!valid(x,y,d))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,group==="ground-bisha"?m.rawPlacementScale/65536:1);
    for(const [id,a,b,c,dd,dx,dy,black] of row.paint){const [sx,sy,w,h,l,t]=m.cells[id];
     ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,dd/65536,dx/20,dy/20);ctx.drawImage(black?images.get("black"):image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}
    }}finally{ctx.restore();}
    return true;
   },
   draw(ctx,f,x,y,d,childTick=0,sourceShadow=false){
    const r=row(f),image=images.get(sourceShadow?"downJShadow":"actor");if(!r||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.translate(ox/20,oy/20);ctx.scale(oa/65536,od/65536);
     for(const [depth,id,sx,sy,dx,dy,alpha,tint,skewY=0,skewX=0] of r.paint){
      const bank=m.children[id],leaf=bank?bank[id===101?Math.min(childTick,bank.length-1):childTick%bank.length]:[id,0,0];
      if(leaf===null)continue; // original #101 F17 terminal empty
      const cell=m.cells[leaf[0]];
      if(!cell)throw Error("source leaf missing");
      const [cx,cy,w,h,l,t]=cell;ctx.save();try{ctx.transform(sx,skewY,skewX,sy,dx,dy);ctx.globalAlpha*=alpha;
       ctx.drawImage(tint==="black"?images.get("black"):image,cx,cy,w,h,l+leaf[1],t+leaf[2],w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}
    return true;
   },
   dispose(){if(owned.delete(pack))close();}
  });owned.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalSasukeXzMotion=o=>load("motion",o),isOriginalSasukeXzMotion=p=>owned.get(p)==="motion";
export const loadOriginalSasukeXzFirstJ=o=>load("j1",o),isOriginalSasukeXzFirstJ=p=>owned.get(p)==="j1";
export const loadOriginalSasukeXzEncounter=o=>load("encounter",o),isOriginalSasukeXzEncounter=p=>owned.get(p)==="encounter";
export const loadOriginalSasukeXzChain=o=>load("chain",o),isOriginalSasukeXzChain=p=>owned.get(p)==="chain";
export const loadOriginalSasukeXzJ4=o=>load("j4",o),isOriginalSasukeXzJ4=p=>owned.get(p)==="j4";
export const loadOriginalSasukeXzJ5=o=>load("j5",o),isOriginalSasukeXzJ5=p=>owned.get(p)==="j5";
export const loadOriginalSasukeXzAirJ=o=>load("air-j",o),isOriginalSasukeXzAirJ=p=>owned.get(p)==="air-j";
export const loadOriginalSasukeXzAirU=o=>load("air-u",o),isOriginalSasukeXzAirU=p=>owned.get(p)==="air-u";

export const loadOriginalSasukeXzAirBisha=o=>load("air-bisha",o),isOriginalSasukeXzAirBisha=p=>owned.get(p)==="air-bisha";

export const loadOriginalSasukeXzGroundU=o=>load("ground-u",o),isOriginalSasukeXzGroundU=p=>owned.get(p)==="ground-u";

export const loadOriginalSasukeXzDownU=o=>load("down-u",o),isOriginalSasukeXzDownU=p=>owned.get(p)==="down-u";

export const loadOriginalSasukeXzUpU=o=>load("up-u",o),isOriginalSasukeXzUpU=p=>owned.get(p)==="up-u";

export const loadOriginalSasukeXzDownJStart=o=>load("down-j-start",o),isOriginalSasukeXzDownJStart=p=>owned.get(p)==="down-j-start";

export const loadOriginalSasukeXzDownJEnd=o=>load("down-j-end",o),isOriginalSasukeXzDownJEnd=p=>owned.get(p)==="down-j-end";

export const loadOriginalSasukeXzUpJ=o=>load("up-j",o),isOriginalSasukeXzUpJ=p=>owned.get(p)==="up-j";

export const loadOriginalSasukeXzGroundBisha=o=>load("ground-bisha",o),isOriginalSasukeXzGroundBisha=p=>owned.get(p)==="ground-bisha";

export const loadOriginalSasukeXzUpperBisha=o=>load("upper-bisha",o),isOriginalSasukeXzUpperBisha=p=>owned.get(p)==="upper-bisha";

export const loadOriginalSasukeXzThrow1=o=>load("throw1",o),isOriginalSasukeXzThrow1=p=>owned.get(p)==="throw1";

export const loadOriginalSasukeXzThrow2=o=>load("throw2",o),isOriginalSasukeXzThrow2=p=>owned.get(p)==="throw2";

export const loadOriginalSasukeXzSuperBisha=o=>load("super-bisha",o),isOriginalSasukeXzSuperBisha=p=>owned.get(p)==="super-bisha";
