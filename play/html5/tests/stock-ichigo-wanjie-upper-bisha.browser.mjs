import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage();await page.goto(new URL("index.html",url).href);
 const result=await page.evaluate(async()=>{
  const A=await import("./core/original-stock-ichigo-wanjie.mjs"),B=await import("./core/stock-ichigo-wanjie-upper-bisha.mjs"),p=await A.loadOriginalIchigoWanjieUpperBisha();
  if(!p||p.face.width!==169||p.face.height!==120)throw Error("missing source");
  const ctx=new OffscreenCanvas(720,480).getContext("2d",{willReadFrequently:true});let draws=0,min=Infinity,events=[],hits=[],blanks=[],noBody=[],frozen=0;
  for(const facing of [-1,1]){
   const a={alive:true,id:"ichigo_wanjie",actorSymbol:1168,actionState:0,active:"move",pose:"idle",grounded:true,facing,x:350,y:280,qi:300},input={super:true,up:true};
   let s=B.enterIchigoWanjieUpperBisha(p,a,input);if(!s||s.qi!==200)throw Error("source gate");
   for(const variant of [{id:"ichigo"},{qi:99},{actorSymbol:642},{inAir:true},{active:"hurt"}])if(B.enterIchigoWanjieUpperBisha(p,{...a,...variant},input))throw Error("false source");
   if(B.enterIchigoWanjieUpperBisha({...p},a,input)||B.enterIchigoWanjieUpperBisha(p,a,{super:true}))throw Error("forged source or wrong direction");
   while(s.pose!=="handoff"){
    ctx.clearRect(0,0,720,480);if(!p.draw(ctx,s.frame,s.x,s.y,s.facing,0,s.shadow))throw Error("missing source draw");let n=0,px=ctx.getImageData(0,0,720,480).data;for(let i=3;i<px.length;i+=4)if(px[i])n++;if(n){min=Math.min(min,n);draws++;}else if(facing===1)blanks.push(s.frame);
    const h=B.readIchigoWanjieUpperBishaHitVO(p,s),r=p.attackArea(s.frame,s.x,s.y,facing);if(Boolean(h)!==Boolean(r))throw Error("false atmospheric hit");if(h)hits.push([facing,s.frame,h.id,h.power,h.hitType,h.hity,h.hurtType,r.width,r.height]);
    if(!p.bodyArea(s.frame,s.x,s.y,facing)&&facing===1)noBody.push(s.frame);
    if(s.cutIn||s.cue||s.velocity||s.gravity!==null||s.shine)events.push([facing,s.frame,s.cutIn,s.cue,s.velocity,s.gravity,s.shine]);
    if(s.casterOnly){frozen++;s=B.stepIchigoWanjieUpperBisha(p,s,{animation:true,worldRan:false,x:999,y:999});if(s.x!==350||s.y!==280)throw Error("private movement");}
    else{if(B.stepIchigoWanjieUpperBisha(p,s,{animation:true,worldRan:false})!==s)throw Error("frozen world advanced");s=B.stepIchigoWanjieUpperBisha(p,s,{animation:true});}
   }
  }
  return {draws,min,events,hits,blanks,noBody,frozen,pcm:[p.sound(615).length,p.sound(616).length,p.sound(665).length]};
 });
 assert.equal(result.draws,164);assert(result.min>0);assert.deepEqual(result.blanks,[618,619,620]);assert.deepEqual(result.noBody,Array.from({length:83},(_,i)=>603+i));assert.equal(result.frozen,18);
 assert.deepEqual(result.pcm,[12647,9792,9792]);
 assert.deepEqual(result.hits.filter(h=>h[0]===1).map(h=>h.slice(1,7)),Array.from({length:50},(_,i)=>[622+i,i<47?"sbs":"sbs2",20,1,i<47?-.5:-5,i<47?0:1]));
 assert(result.hits.every(h=>Math.abs(h[7]-188.28582000732422)<1e-9&&Math.abs(h[8]-196.99664306640625)<1e-9));
 let refused=0;for(const path of ["stock-ichigo-wanjie-upper-bisha/manifest.json","stock-ichigo-wanjie-upper-bisha/actor.png","stock-ichigo-super-bisha/face.png","stock-ichigo-ground-bisha/sound-320.wav","stock-naruto-xianren-motion/sound-163.wav"])for(const corrupt of [false,true]){
  const route="**/"+path;await page.route(route,async o=>{if(!corrupt)return o.abort();const response=await o.fetch(),buf=Buffer.from(await response.body());buf[buf.length>>>1]^=1;await o.fulfill({response,body:buf});});
  assert(await page.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieUpperBisha()));await page.unroute(route);refused++;
 }console.log(JSON.stringify({...result,refused}));
}finally{await browser.close();}
