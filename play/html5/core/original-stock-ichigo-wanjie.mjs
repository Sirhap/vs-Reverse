// Original Bankai Ichigo: ichigo.swf external F3 #1168, fighter.xml startFrame=2.
// The ordinary F2 #642, half-hollow F4 #1855 and complete-hollow F5 #2310 are excluded.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const pins=Object.freeze({motion:"7e8c8d2410e2a4b692fa0d6292a764f7ebf400c4c8b5cfc1c1b804137ac108c0",
 dash:"89b68975f6776efc492e1cd872b2da885720f91618c7258bb2b7fe4f9e9f5a60",
 "full-transform":"62d07d57e8e184b773e677a7b9fd98428cb5c0945da95191aa4f31cc3d1f97f1",
 "super-bisha":"72d77cba7e56cedfb8c93f721c60a63bfdfa99811452fdd304e52a3fa0093125",
 "upper-bisha":"df67f49652ebd8ffeef8df5383d6ea48548da37c8305a592365eb40cba2e1eac",
 throw:"75c3de5f2e226ebe7971420902e5da40bd93eef00c2783c31861fec05e4240f9",
 "ground-bisha":"86c789255e646050860fbc97d597a848bf97d94634a32c9cac17cce69b937a91",
 "ground-u":"fd802b951fcfa203e548259edaabfed9c91056d1f429125293cb9066fe1e27b7",
 "up-u":"2a6487d5c67cdfd4921c65433004d9b50d58e38f03d43e74683a8bcc9bfcf97c",
 "down-u":"2f514c4ae0fe9bc166042ffab066ef4eb3d88c0b883139484a9c7d9c5e0520c5",
 "air-u":"50ce0c9b240fcef002626921a9a19449f0b34f5c122a7658e7e8c516c14d7887",
 "air-j":"36dff06ca58b9fd0187f1f1f4a17f2eab1d4968bb48bc63ba8bbe73a8b215567",
 "up-j":"178738c43e69fd6951eef08dfd9b6a4e1eb325efceae7671fa01f9a18d888a9a",
 "down-j":"409638c588be3d78dbf09ad3114bfd26c0b75d16829f49bb53ff175ed6c20e3c",
 j3:"bb5fabe6ba44450e4f1a69b8a64c917888d70d096cec3012f887cb667d2c61dd",
 j2:"8d34bf839d237277a5e5c13c86686ec03025bc869736a6d383e74bb26b31055e",
 j1:"476ba2780e3d57fdd4118cab2e4529f7c253895074fc646f089b52a2b3c3045f",
 encounter:"f0be8a61aec21a26aec656f6b4448acb2d57ed478f0315cec135a09f978a27d9"});
const own=new WeakMap(),F=Object.freeze;
export const ICHIGO_WANJIE_SOURCE=F({id:"ichigo_wanjie",actor:1168,outerFrame:3,speed:12,jumpPower:17,heavy:3,bgm:F({id:"ichigo_wanjie",url:"assets/bgm/ichigo.mp3",rate:1}),
 idleChildren:12,walk:F({first:10,last:17,loop:18,footsteps:F([11,15])}),
 jump:F({windup:55,launch:62,midair:70,fall:76,land:82,idle:86}),dash:F({start:35,launch:36,brake:45,idle:50,multiplier:2.3,shadow:F([-200,-200,-200])}),
 opening:F({start:912,idle:970,shakeStart:912,shakeEnd:938}),hurt:F({guard:802,guardRecover:809,first:826,fly:839,flyChildren:10,land:846,bounce:855,down:862,getup:870,idle:878}),
 breakfall:F({start:888,idle:899}),win:F({start:989,stop:1011}),lose:F({start:1029,stop:1055})});
const transform=(ctx,[a,b,c,d,x,y])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);
const point=([a,b,c,d,x,y],u,v)=>[(a*u+c*v)/65536+x/20,(b*u+d*v)/65536+y/20];
const valid=(x,y,d)=>Number.isFinite(x)&&Number.isFinite(y)&&[1,-1].includes(d);
async function load(group,{signal}={}){
 const dir=new URL("../assets/stock-ichigo-wanjie-"+group+"/",import.meta.url),images=new Map(),sounds=new Map();
 const close=()=>{for(const i of images.values())i.close();images.clear();sounds.clear();};
 const bytes=async(path,type,max,pin)=>{
  const raw=await readWinnerAssetBytes(new URL(path,dir),type,max,{signal});
  if(await winnerDigest(raw)!==pin)throw Error("Bankai source digest");return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pins[group])));
  if(m.schema!=="ichigo-wanjie-"+group+"/v1"||m.actor!==1168||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||
   m.outer.join()!=="65536,0,0,65536,-10,-486")throw Error("Wrong Ichigo form");
  for(const [key,p] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(p.path,"image/png",65536,p.sha256)],{type:"image/png"}));images.set(key,im);
   if(im.width!==p.width||im.height!==p.height)throw Error("Bankai dimensions");
  }
  if(group==="dash"||group==="air-u"||group==="down-u"||group==="up-u"||group==="ground-u"||group==="ground-bisha"||group==="throw"||group==="upper-bisha"||group==="super-bisha"){
   // ShadowEffectView applies RGB offsets (-200,-200,-200) to the
   // original actor's bitmap; its transparency and source cels remain intact.
   const actor=images.get("actor"),canvas=new OffscreenCanvas(actor.width,actor.height),c=canvas.getContext("2d",{willReadFrequently:true});
   c.drawImage(actor,0,0);const pixels=c.getImageData(0,0,actor.width,actor.height),v=pixels.data;
   for(let i=0;i<v.length;i+=4)for(let j=0;j<3;j++)v[i+j]=Math.max(0,v[i+j]-200);
   c.putImageData(pixels,0,0);images.set("shadow",await createImageBitmap(canvas));
  }
  for(const [f,p] of Object.entries(m.audio)){
   const raw=await bytes(p.path,"audio/wav",44+2*p.count*(p.channels??1),p.sha256);
   const pcm=await new OfflineAudioContext(1,1,p.hz).decodeAudioData(raw.buffer);
   if(pcm.sampleRate!==p.hz||pcm.numberOfChannels!==(p.channels??1)||pcm.length!==p.count)throw Error("Bankai original PCM");
   const key=f.startsWith("voice-")||f.endsWith("-side")?f:Number(f);
   if(p.points){
    const [from,to]=p.points,b=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.count}),raw=pcm.getChannelData(0);
    for(let ch=0;ch<2;ch++){const out=b.getChannelData(ch);for(let n=0;n<out.length;n++){const t=Math.min(1,n*44100/p.hz/to[0]);out[n]=raw[n]*(from[ch+1]+t*(to[ch+1]-from[ch+1]))/32768;}}sounds.set(key,b);
   }else if(p.envelope){
    const b=new AudioBuffer({numberOfChannels:2,sampleRate:p.hz,length:p.out44===undefined?p.count:p.out44*p.hz/44100});
    p.envelope.forEach((level,i)=>{const out=b.getChannelData(i),data=pcm.getChannelData(0);for(let n=0;n<out.length;n++)out[n]=data[n]*level/32768;});sounds.set(key,b);
   }else if(p.out44!==undefined){
    const slice=new AudioBuffer({numberOfChannels:pcm.numberOfChannels,sampleRate:p.hz,length:p.out44*p.hz/44100});
    for(let i=0;i<pcm.numberOfChannels;i++)slice.copyToChannel(pcm.getChannelData(i).subarray(0,slice.length),i);
    sounds.set(key,slice);
   }else sounds.set(key,pcm);
  }
  signal?.throwIfAborted();
  const row=f=>own.has(pack)&&Number.isInteger(f)?m.rows[f]??null:null;
  function box(i,f,x,y,d){
   const mark=row(f)?.[i];if(!mark||!valid(x,y,d))return null;
   const corners=[[0,0],[1319/20,0],[0,810/20],[1319/20,810/20]].map(p=>point(m.outer,...point(mark,...p)));
   const xx=corners.map(p=>x+d*p[0]),yy=corners.map(p=>y+p[1]);
   return {x:Math.min(...xx),y:Math.min(...yy),width:Math.max(...xx)-Math.min(...xx),height:Math.max(...yy)-Math.min(...yy)};
  }
  const pack=F({face:["ground-bisha","upper-bisha","super-bisha"].includes(group)?images.get("bisha"):r=>own.has(pack)&&Object.hasOwn(m.faces,r)?images.get(r)??null:null,sound:(f,layer=0)=>own.has(pack)&&Number.isInteger(f)?(layer===0?sounds.get(f):layer===1&&(f===127&&group==="air-u"||f===465&&group==="throw")?sounds.get(f+"-side"):null)??null:null,
   voice(role,{busy=false,rate=1,random=Math.random}={}){
    if(!own.has(pack)||!m.voiceRoles||busy||!Object.hasOwn(m.voiceRoles,role)||!Number.isFinite(rate)||rate<0||rate>1||typeof random!=="function")return null;
    const chance=random(),choices=m.voiceRoles[role];if(!Number.isFinite(chance)||chance<0||chance>=1||chance>rate)return null;
    const pick=choices.length===1?0:random();return Number.isFinite(pick)&&pick>=0&&pick<1?sounds.get(choices[Math.floor(pick*choices.length)])??null:null;
   },
   bodyArea:(f,x,y,d)=>box(1,f,x,y,d),attackArea:(f,x,y,d)=>box(2,f,x,y,d),checkerArea:(f,x,y,d)=>group==="ground-u"?box(3,f,x,y,d):null,
   draw(ctx,f,x,y,d,childTick=0,shadow=false){
    const layers=row(f)?.[0],image=images.get(shadow?"shadow":"actor");if(!layers||!image||!valid(x,y,d)||!Number.isSafeInteger(childTick)||childTick<0)return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);transform(ctx,m.outer);
     for(const [sym,mat,alpha=256] of layers){
      // F912 creates both independent child timelines by source callback.
      // Root F941 removes the effect, without resetting #1132's animation.
      const tick=f>=912&&f<970?f-912+1:childTick;
      const clipTick=group==="up-j"&&sym===826?f-240:group==="ground-bisha"&&sym===923?f-551:group==="super-bisha"&&sym===1016?f-704:group==="super-bisha"&&sym===1025?f-722:tick,bank=m.children[sym],frame=bank[clipTick%bank.length],parts=sym===1025?frame:[frame];
      ctx.save();try{ctx.globalAlpha*=alpha/256;transform(ctx,mat);for(const [leaf,child] of parts){const [sx,sy,w,h,l,t]=m.cells[leaf];ctx.save();try{transform(ctx,child);ctx.drawImage(image,sx,sy,w,h,l,t,w,h);}finally{ctx.restore();}}}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },dispose(){if(own.delete(pack))close();}
  });own.set(pack,group);return pack;
 }catch{close();return null;}
}
export const loadOriginalIchigoWanjieMotion=o=>load("motion",o),isOriginalIchigoWanjieMotion=p=>own.get(p)==="motion";
export const loadOriginalIchigoWanjieDash=o=>load("dash",o),isOriginalIchigoWanjieDash=p=>own.get(p)==="dash";
export const loadOriginalIchigoWanjieFirstJ=o=>load("j1",o),isOriginalIchigoWanjieFirstJ=p=>own.get(p)==="j1";
export const loadOriginalIchigoWanjieEncounter=o=>load("encounter",o),isOriginalIchigoWanjieEncounter=p=>own.get(p)==="encounter";

export const loadOriginalIchigoWanjieSecondJ=o=>load("j2",o),isOriginalIchigoWanjieSecondJ=p=>own.get(p)==="j2";
export const loadOriginalIchigoWanjieThirdJ=o=>load("j3",o),isOriginalIchigoWanjieThirdJ=p=>own.get(p)==="j3";
export const loadOriginalIchigoWanjieDownJ=o=>load("down-j",o),isOriginalIchigoWanjieDownJ=p=>own.get(p)==="down-j";
export const loadOriginalIchigoWanjieUpJ=o=>load("up-j",o),isOriginalIchigoWanjieUpJ=p=>own.get(p)==="up-j";
export const loadOriginalIchigoWanjieAirJ=o=>load("air-j",o),isOriginalIchigoWanjieAirJ=p=>own.get(p)==="air-j";
export const loadOriginalIchigoWanjieAirU=o=>load("air-u",o),isOriginalIchigoWanjieAirU=p=>own.get(p)==="air-u";

export const loadOriginalIchigoWanjieDownU=o=>load("down-u",o),isOriginalIchigoWanjieDownU=p=>own.get(p)==="down-u";

export const loadOriginalIchigoWanjieUpU=o=>load("up-u",o),isOriginalIchigoWanjieUpU=p=>own.get(p)==="up-u";

export const loadOriginalIchigoWanjieGroundU=o=>load("ground-u",o),isOriginalIchigoWanjieGroundU=p=>own.get(p)==="ground-u";

export const loadOriginalIchigoWanjieGroundBisha=o=>load("ground-bisha",o),isOriginalIchigoWanjieGroundBisha=p=>own.get(p)==="ground-bisha";

export const loadOriginalIchigoWanjieThrow=o=>load("throw",o),isOriginalIchigoWanjieThrow=p=>own.get(p)==="throw";

export const loadOriginalIchigoWanjieUpperBisha=o=>load("upper-bisha",o),isOriginalIchigoWanjieUpperBisha=p=>own.get(p)==="upper-bisha";

export const loadOriginalIchigoWanjieSuperBisha=o=>load("super-bisha",o),isOriginalIchigoWanjieSuperBisha=p=>own.get(p)==="super-bisha";

export const loadOriginalIchigoWanjieFullTransform=o=>load("full-transform",o),isOriginalIchigoWanjieFullTransform=p=>own.get(p)==="full-transform";
