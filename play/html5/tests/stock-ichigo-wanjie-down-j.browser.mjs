import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{const page=await browser.newPage();await page.goto(new URL("index.html",url).href);
 const r=await page.evaluate(async()=>{
  const A=await import("./core/original-stock-ichigo-wanjie.mjs"),D=await import("./core/stock-ichigo-wanjie-down-j.mjs"),p=await A.loadOriginalIchigoWanjieDownJ(),base={id:"ichigo_wanjie",actorSymbol:1168,alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,x:240,y:200,qi:294},keys={down:true,attack:true};
  if(!p)throw Error("missing signed down J");const cues=[],markers=[],shakes=[],shines=[],forms=[],ends=[],audio=[p.sound(212),p.sound(213)],brush=new OffscreenCanvas(500,350).getContext("2d",{willReadFrequently:true});
  const raw=await(await fetch("./assets/stock-sasuke-xz-air-u/sound-102.wav")).arrayBuffer(),pcm=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw);let amplitude=0;
  for(let i=0;i<9216;i++)for(const [ch,g] of [[0,15941],[1,16236]]){if(Math.abs(audio[0].getChannelData(ch)[i]-pcm.getChannelData(0)[i]*g/32768)>1e-6)throw Error("bad stereo envelope");amplitude=Math.max(amplitude,Math.abs(audio[0].getChannelData(ch)[i]));}
  let draw=0,min=Infinity;
  for(const facing of [-1,1]){const input={...base,facing};let s=D.enterIchigoWanjieDownJ(p,input,keys);if(!s||D.enterIchigoWanjieDownJ({...p},input,keys)||D.enterIchigoWanjieDownJ(p,{...input,actorSymbol:642},keys)||D.enterIchigoWanjieDownJ(p,input,{attack:true})||D.enterIchigoWanjieDownJ(p,{...input,pose:"walk",frame:10},keys)||D.enterIchigoWanjieDownJ(p,{...input,inAir:true},keys))throw Error("bad admission");
   for(let n=0;s.pose!=="idle"&&n<65;n++){if(D.stepIchigoWanjieDownJ(p,s,{worldRan:false,animation:true})!==s)throw Error("paused state mutated");
    if(n%2===0){brush.clearRect(0,0,500,350);if(!p.draw(brush,s.frame,s.x,s.y,s.facing))throw Error("actor failed");let ink=0;for(const [i,a] of brush.getImageData(0,0,500,350).data.entries())if((i&3)===3&&a)ink++;min=Math.min(min,ink);draw++;const v=D.readIchigoWanjieDownJHitVO(p,s),rect=p.attackArea(s.frame,s.x,s.y,s.facing);if(Boolean(v)!==Boolean(rect))throw Error("unauthored marker");if(v)markers.push([s.frame,rect.x,rect.width,v.power,v.hitx,v.hurtType,v.isBreakDef]);if(s.steelBody)throw Error("false first-form steel");if(s.frame===219)ends.push(s.actionState);if(s.frame===205)forms.push(s.qi);}
    if(s.soundFrame)cues.push(s.soundFrame);if(s.shakeY)shakes.push(s.frame);if(s.shine)shines.push(s.shine);s=D.stepIchigoWanjieDownJ(p,s,{animation:n%2===1});
   }if(s.pose!=="idle"||s.frame!==1)throw Error("source recovery");
  }const samples=audio.map(v=>[v.sampleRate,v.length,v.numberOfChannels]);p.dispose();if(D.enterIchigoWanjieDownJ(p,{...base,facing:1},keys))throw Error("disposed accepted");
  return {forms,ends,draw,min,cues,markers,shakes,shines,samples,amplitude};
 });assert.equal(r.draw,56);assert(r.min>0&&r.amplitude>0);assert.deepEqual(r.forms,[300,300]);assert.deepEqual(r.ends,[40,40]);assert.deepEqual(r.shakes,[214,214]);assert.deepEqual(r.shines,[1183014,1183014]);assert.deepEqual(r.cues,[212,213,212,213]);assert.deepEqual(r.samples,[[11025,9216,2],[22050,12750,1]]);assert.deepEqual(r.markers.map(m=>m[0]),[216,217,218,216,217,218]);assert(r.markers.every(m=>m[3]===80&&m[4]===-2&&m[5]===0&&m[6]));assert(Math.abs(r.markers[0][1]+r.markers[3][1]+r.markers[0][2]-480)<1e-9);
 let negative=0;for(const path of ["stock-ichigo-wanjie-down-j/manifest.json","stock-ichigo-wanjie-down-j/actor.png","stock-ichigo-throw/throw-84.wav","stock-sasuke-xz-air-u/sound-102.wav"])for(const corrupt of [false,true]){let route="**/"+path;await page.route(route,async o=>{if(!corrupt)return o.abort();let response=await o.fetch(),b=Buffer.from(await response.body());b[b.length>>>1]^=1;await o.fulfill({response,body:b});});assert(await page.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieDownJ()));await page.unroute(route);negative++;}
 console.log(JSON.stringify({...r,negative}));
}finally{await browser.close();}
