import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{const p=await b.newPage();await p.goto(new URL("index.html",url).href);const r=await p.evaluate(async()=>{
 const A=await import("./core/original-stock-ichigo-wanjie.mjs"),One=await import("./core/stock-ichigo-wanjie-first-j.mjs"),Two=await import("./core/stock-ichigo-wanjie-second-j.mjs"),Three=await import("./core/stock-ichigo-wanjie-third-j.mjs");
 const [p1,p2,p3]=await Promise.all([A.loadOriginalIchigoWanjieFirstJ(),A.loadOriginalIchigoWanjieSecondJ(),A.loadOriginalIchigoWanjieThirdJ()]);if(!p3)throw Error("authentic third pack failed");
 const audio=p3.sound(183),stereo=p3.sound(184),ref=await new OfflineAudioContext(1,1,22050).decodeAudioData(await(await fetch("./assets/stock-ichigo-throw2/throw-146.wav")).arrayBuffer());
 const samples=[audio.length,ref.length,audio.numberOfChannels,stereo.length,stereo.numberOfChannels],exact=audio.getChannelData(0).every((v,i)=>v===ref.getChannelData(0)[i]),asym=stereo.getChannelData(0).some((v,i)=>v!==stereo.getChannelData(1)[i]);
 const m=await(await fetch("./assets/stock-ichigo-wanjie-j3/manifest.json")).json(),atlas=await createImageBitmap(await(await fetch("./assets/stock-ichigo-wanjie-j3/actor.png")).blob()),scan=new OffscreenCanvas(atlas.width,atlas.height).getContext("2d",{willReadFrequently:true});scan.drawImage(atlas,0,0);let blackInk=0;
 for(const leaf of [765,767,771,773,775,777,779]){const [x,y,w,h]=m.cells[leaf],d=scan.getImageData(x,y,w,h).data;for(let i=0;i<d.length;i+=4)if(d[i+3]){if(d[i]||d[i+1]||d[i+2])throw Error("non-black source blade");blackInk++;}}atlas.close();
 const canvas=new OffscreenCanvas(500,360).getContext("2d",{willReadFrequently:true}),rect=[],cues=[],grants=[],shines=[],T={attack:true};let n=0,min=Infinity,denies=true;
 for(const facing of [-1,1]){
  let j=One.enterIchigoWanjieFirstJ({id:"ichigo_wanjie",actorSymbol:1168,pose:"idle",frame:1,x:250,y:250,vecX:0,vecY:0,facing},T,{enabled:true,alive:true,grounded:true});
  while(j.frame<151)j=One.stepIchigoWanjieFirstJ(j,{animation:true});let s=Two.enterIchigoWanjieSecondJ(p1,p2,j,T);
  while(s.frame<170){denies&&=Three.enterIchigoWanjieThirdJ(p2,p3,s,T)===null;s=Two.stepIchigoWanjieSecondJ(p2,s,{animation:true});}
  denies&&=Three.enterIchigoWanjieThirdJ(p2,{...p3},s,T)===null&&Three.enterIchigoWanjieThirdJ(p2,p3,{...s},T)===null&&Three.enterIchigoWanjieThirdJ(p2,p3,s,{...T,down:true})===null;
  let u=Three.enterIchigoWanjieThirdJ(p2,p3,s,T);
  for(let wall=0;u.pose!=="idle"&&wall<40;wall++){
   if(Three.stepIchigoWanjieThirdJ(p3,u,{worldRan:false,animation:true})!==u)throw Error("paused clock");
   if(wall%2===0){canvas.clearRect(0,0,500,360);if(!p3.draw(canvas,u.frame,u.x,u.y,facing,0))throw Error("missing actor original");const data=canvas.getImageData(0,0,500,360).data;let ink=0;for(let i=3;i<data.length;i+=4)if(data[i])ink++;min=Math.min(min,ink);n++;
    if(facing===1){const vo=Three.readIchigoWanjieThirdJHitVO(p3,u),box=p3.attackArea(u.frame,0,0,1);if(vo||box){if(!vo||!box)throw Error("marker authority mismatch");rect.push([u.frame,box,vo.power,vo.hurtType,vo.hity]);}if(u.grants)grants.push(u.frame);}
   }if(u.blackShine)shines.push([u.frame,u.vecX,u.dampingX]);if(u.soundFrame)cues.push([u.frame,p3.sound(u.soundFrame).length]);u=Three.stepIchigoWanjieThirdJ(p3,u,{animation:wall%2===1});
  }
 }
 for(const q of [p1,p2,p3])q.dispose();return {samples,exact,asym,blackInk,draw:n,min,rect,cues,grants,shines,denies};
 });assert(r.exact&&r.asym&&r.denies);assert.deepEqual(r.samples,[20000,20008,1,8261,2]);assert(r.blackInk>100&&r.min>0);assert.equal(r.draw,38);assert.deepEqual(r.rect.map(q=>q[0]),[184,185,186,187,188,189]);assert.equal(new Set(r.rect.map(q=>JSON.stringify(q[1]))).size,6);assert(r.rect.every(q=>q[2]===40&&q[3]===0&&q[4]===-7));assert.deepEqual(r.grants,[191,192,193,194,195,196,197,198,199,200]);assert.deepEqual(r.shines,[[184,-3,.24],[184,3,.24]]);assert.deepEqual(r.cues,[[183,20000],[184,8261],[183,20000],[184,8261]]);
 let negative=0;for(const path of ["stock-ichigo-wanjie-j3/actor.png","stock-ichigo-wanjie-j3/manifest.json","stock-ichigo-throw2/throw-146.wav","stock-ichigo-throw/throw-319.wav"])for(const bad of [false,true]){
  const route="**/"+path;await p.route(route,async x=>{if(!bad)return x.abort();const res=await x.fetch(),buf=Buffer.from(await res.body());buf[Math.floor(buf.length/2)]^=1;await x.fulfill({response:res,body:buf});});assert(await p.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieThirdJ()));await p.unroute(route);negative++;
 }console.log(JSON.stringify({...r,negative}));
}finally{await b.close();}
