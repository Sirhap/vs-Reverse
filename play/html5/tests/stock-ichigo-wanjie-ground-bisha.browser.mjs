import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const page=await b.newPage();await page.goto(new URL("index.html",url).href);
const proof=await page.evaluate(async()=>{
 const A=await import("./core/original-stock-ichigo-wanjie.mjs"),B=await import("./core/stock-ichigo-wanjie-ground-bisha.mjs"),base=await import("./core/original-stock-ichigo-ground-bisha.mjs"),[p,old]=await Promise.all([A.loadOriginalIchigoWanjieGroundBisha(),base.loadOriginalIchigoGroundBisha()]);
 const brush=new OffscreenCanvas(720,420).getContext("2d",{willReadFrequently:true}),actor={id:"ichigo_wanjie",actorSymbol:1168,x:290,y:250,alive:true,grounded:true,active:"move",actionState:0,pose:"idle",frame:1,facing:1,qi:300},key={super:true};
 let n=0,min=Infinity,trace=[],hits=[],privateFrames=0,bodyless=[];
 if(!p||!old||p.face.width!==169||p.face.height!==120)throw Error("missing original face");
 const fpx=im=>{const c=new OffscreenCanvas(169,120).getContext("2d");c.drawImage(im,0,0);return c.getImageData(0,0,169,120).data;};const px=fpx(p.face),orig=fpx(old.face);if(px.some((v,i)=>v!==orig[i]))throw Error("not exact source same #14 face");
 for(const v of [{id:"ichigo"},{actorSymbol:1855},{qi:99},{inAir:true},{grounded:false},{active:"hurt"}])if(B.enterIchigoWanjieGroundBisha(p,{...actor,...v},key))throw Error("false entry");
 if(B.enterIchigoWanjieGroundBisha({...p},actor,key))throw Error("forged pack");
 for(const facing of [-1,1]){
  let s=B.enterIchigoWanjieGroundBisha(p,{...actor,facing},key);if(s.qi!==200)throw Error("wrong cost");
  while(s.pose!=="idle"){
   brush.clearRect(0,0,720,420);if(!p.draw(brush,s.frame,s.x,s.y,s.facing))throw Error("no actor");const d=brush.getImageData(0,0,720,420).data;let ink=0;for(let i=3;i<d.length;i+=4)if(d[i])ink++;min=Math.min(min,ink);n++;
   const h=B.readIchigoWanjieGroundBishaHitVO(p,s),rect=p.attackArea(s.frame,s.x,s.y,facing);if(Boolean(h)!==Boolean(rect))throw Error("false attack");if(h)hits.push([s.frame,h.power,h.hurtType,h.hitType,rect.width]);
   if(!p.bodyArea(s.frame,s.x,s.y,facing)&&facing===1)bodyless.push(s.frame);
   if(s.cue||s.cutIn||s.shine)trace.push([facing,s.frame,s.cue,s.cutIn,s.dark,s.shine]);
   if(s.casterOnly){privateFrames++;const prev=B.stepIchigoWanjieGroundBisha(p,s,{worldRan:false,animation:false});if(prev!==s)throw Error("no private animation pulse");s=B.stepIchigoWanjieGroundBisha(p,s,{worldRan:false,animation:true,x:999});if(s.x!==290)throw Error("private movement");}
   else{if(B.stepIchigoWanjieGroundBisha(p,s,{worldRan:false,animation:true})!==s)throw Error("frozen world advanced");s=B.stepIchigoWanjieGroundBisha(p,s,{animation:true});}
  }
 }
 return {n,min,trace,hits,privateFrames,bodyless,pcm:[p.sound(551).length,p.sound(552).length]};
});assert.equal(proof.n,98);assert(proof.min>0);assert.equal(proof.privateFrames,26);assert.deepEqual(proof.pcm,[12750,21909]);assert.deepEqual(proof.bodyless,Array.from({length:17},(_,i)=>534+i));assert.deepEqual(proof.hits.map(v=>v.slice(0,4)),[...Array.from({length:7},(_,i)=>[551+i,300,1,5]),...Array.from({length:7},(_,i)=>[551+i,300,1,5])]);assert.deepEqual(proof.trace.filter(v=>v[0]===1).map(v=>v.slice(1)),[[535,8,"start",null,false],[548,null,"end",null,false],[551,794,null,null,false],[552,924,null,1183014,true]]);
let negative=0;for(const path of ["stock-ichigo-wanjie-ground-bisha/manifest.json","stock-ichigo-wanjie-ground-bisha/actor.png","stock-ichigo-ground-bisha/face.png","stock-ichigo-throw/throw-84.wav","stock-ichigo-wanjie-down-u/sound-867.wav"])for(const corrupt of [false,true]){const route="**/"+path;await page.route(route,async o=>{if(!corrupt)return o.abort();const response=await o.fetch(),buf=Buffer.from(await response.body());buf[buf.length>>>1]^=1;await o.fulfill({response,body:buf});});assert(await page.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieGroundBisha()));await page.unroute(route);negative++;}console.log(JSON.stringify({...proof,negative}));
}finally{await b.close();}
