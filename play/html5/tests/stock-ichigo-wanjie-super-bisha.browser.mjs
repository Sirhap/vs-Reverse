import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage();await page.goto(new URL("index.html",url).href);
 const result=await page.evaluate(async()=>{
  const A=await import("./core/original-stock-ichigo-wanjie.mjs"),B=await import("./core/stock-ichigo-wanjie-super-bisha.mjs"),p=await A.loadOriginalIchigoWanjieSuperBisha();
  if(!p||p.face.width!==169||p.face.height!==120)throw Error("missing original source");
  const fly=await import("./core/stock-naruto-ground-u-fly.mjs"),old=await A.loadOriginalIchigoWanjieGroundBisha(),ctx=new OffscreenCanvas(1000,420).getContext("2d",{willReadFrequently:true});let draws=0,min=Infinity,events=[],hits=[],noBody=[],frozen=0,layerCounts=[],alpha=[];
  const draw=ctx.drawImage.bind(ctx);let parts=[];ctx.drawImage=(...args)=>{parts.push(ctx.globalAlpha);return draw(...args);};
  if(!old.draw(ctx,551,250,270,1)||parts.length!==2)throw Error("regressed original one-frame-child source");
  for(const facing of [-1,1]){
   const a={alive:true,id:"ichigo_wanjie",actorSymbol:1168,actionState:0,active:"move",pose:"idle",frame:1,grounded:true,facing,x:500,y:270,qi:300},input={super:true,down:true};
   let s=B.enterIchigoWanjieSuperBisha(p,a,input);if(!s||s.qi!==0)throw Error("source cost");
   for(const variant of [{id:"ichigo"},{pose:"walk",frame:10},{qi:299.999},{actorSymbol:642},{inAir:true},{active:"hurt"}])if(B.enterIchigoWanjieSuperBisha(p,{...a,...variant},input))throw Error("wrong source");
   if(B.enterIchigoWanjieSuperBisha({...p},a,input)||B.enterIchigoWanjieSuperBisha(p,a,{super:true}))throw Error("forged or wrong direction");
   while(s.pose!=="idle"){
    ctx.clearRect(0,0,1000,420);parts=[];if(!p.draw(ctx,s.frame,s.x,s.y,s.facing))throw Error("missing original draw");let n=0,px=ctx.getImageData(0,0,1000,420).data;for(let i=3;i<px.length;i+=4)if(px[i])n++;min=Math.min(min,n);draws++;
    if(facing===1&&[704,722,724,753,754,755,756,757].includes(s.frame)){layerCounts.push([s.frame,parts.length]);alpha.push([s.frame,...parts]);}
    const h=B.readIchigoWanjieSuperBishaHitVO(p,s),r=p.attackArea(s.frame,s.x,s.y,facing);if(Boolean(h)!==Boolean(r))throw Error("wrong original marker");if(h)hits.push([facing,s.frame,h.power,h.hitType,h.hitx,h.hurtType,r.width,r.height]);
    if(s.frame===722){
     const target={id:"naruto",x:550,y:270,hp:580,hpMax:1000,facing:-facing,alive:true};
     const raw={id:"cbs",hitVO:h,hpBefore:580,hpAfter:0,hurtVelocity:{x:30*facing,y:0}};
     if(fly.beginStockNarutoBankaiAirUFly(target,raw))throw Error("unsigned living zero");
     const signed=B.bindBankaiSuperBishaHit(p,s,raw,target);
     if(fly.beginStockNarutoBankaiAirUFly({...target},signed))throw Error("copy living zero");
     const f=fly.beginStockNarutoBankaiAirUFly(target,signed);
     if(f?.state.hp!==0||!f.state.alive||f.state.frame!==1033||fly.beginStockNarutoBankaiAirUFly(target,signed))throw Error("living zero fly or replay");
    }
    if(!p.bodyArea(s.frame,s.x,s.y,facing)&&facing===1)noBody.push(s.frame);
    if(s.cutIn||s.cue||s.shine)events.push([facing,s.frame,s.cutIn,s.cue,s.dark,s.shine]);
    if(s.casterOnly){if(!s.focusOne)throw Error("not super focus");frozen++;s=B.stepIchigoWanjieSuperBisha(p,s,{animation:true,worldRan:false,x:0,y:0});if(s.x!==500||s.y!==270)throw Error("private movement");}
    else{if(B.stepIchigoWanjieSuperBisha(p,s,{animation:true,worldRan:false})!==s)throw Error("frozen world advanced");s=B.stepIchigoWanjieSuperBisha(p,s,{animation:true});}
   }
  }
  return {draws,min,events,hits,noBody,frozen,pcm:[p.sound(722).length,p.sound(725).length],layerCounts,alpha};
 });
 assert.equal(result.draws,164);assert(result.min>0);assert.equal(result.frozen,42);assert.deepEqual(result.noBody,Array.from({length:23},(_,i)=>698+i));assert.deepEqual(result.pcm,[27445,31505]);
 assert.deepEqual(result.hits.filter(h=>h[0]===1).map(h=>h.slice(1,6)),Array.from({length:31},(_,i)=>[722+i,600,5,30,1]));
 assert.deepEqual(result.alpha.slice(-5).map(r=>[r[0],r.slice(-5)]),[[753,Array(5).fill(205/256)],[754,Array(5).fill(154/256)],[755,Array(5).fill(102/256)],[756,Array(5).fill(51/256)],[757,Array(5).fill(0)]]);
 let refused=0;for(const f of ["manifest.json","actor.png","face.png","sound-1028.wav","sound-1031.wav"])for(const corrupt of [false,true]){
  const route="**/stock-ichigo-wanjie-super-bisha/"+f;await page.route(route,async o=>{if(!corrupt)return o.abort();const res=await o.fetch(),buf=Buffer.from(await res.body());buf[buf.length>>>1]^=1;await o.fulfill({response:res,body:buf});});
  assert(await page.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieSuperBisha()));await page.unroute(route);refused++;
 }console.log(JSON.stringify({...result,refused}));
}finally{await browser.close();}
