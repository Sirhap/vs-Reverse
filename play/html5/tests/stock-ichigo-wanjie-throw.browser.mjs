import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage();await page.goto(new URL("index.html",url).href);
 const result=await page.evaluate(async()=>{
  const A=await import("./core/original-stock-ichigo-wanjie.mjs"),B=await import("./core/stock-ichigo-wanjie-throw.mjs"),[p,motion]=await Promise.all([A.loadOriginalIchigoWanjieThrow(),A.loadOriginalIchigoWanjieMotion()]);
  if(!p||!motion)throw Error("missing source");
  const ctx=new OffscreenCanvas(600,360).getContext("2d",{willReadFrequently:true});let draws=0,min=Infinity,events=[],hits=[];
  for(const facing of [-1,1])for(const kind of [1,2]){
   const a={alive:true,id:"ichigo_wanjie",actorSymbol:1168,actionState:0,active:"move",pose:"idle",grounded:true,facing,x:300,y:250},bodyA=motion.bodyArea(1,a.x,a.y,facing),bodyB={x:facing===1?bodyA.x+bodyA.width+1:bodyA.x-21,y:bodyA.y,width:20,height:bodyA.height},target={alive:true,x:bodyB.x,y:250,actionState:0},input={left:facing<0,right:facing>0,attack:kind===1,skill:kind===2},opts={bodyA,bodyB};
   let s=B.enterIchigoWanjieThrow(p,a,target,input,opts);if(!s)throw Error("source gate");
   for(const [aa,bb,oo] of [[{...a,facing:-facing},target,opts],[a,{...target,y:249},opts],[a,{...target,actionState:21},opts],[a,target,{...opts,bodyB:{...bodyB,x:bodyB.x+facing}}],[{...a,actorSymbol:642},target,opts],[a,target,{...opts,bodyA:null}]])if(B.enterIchigoWanjieThrow(p,aa,bb,input,oo))throw Error("false throw");
   if(B.enterIchigoWanjieThrow({...p},a,target,input,opts))throw Error("forged source");
   while(s.pose!=="idle"){
    ctx.clearRect(0,0,600,360);if(!p.draw(ctx,s.frame,s.x,s.y,s.facing,0,s.shadow))throw Error("missing original draw");let n=0,px=ctx.getImageData(0,0,600,360).data;for(let i=3;i<px.length;i+=4)if(px[i])n++;min=Math.min(min,n);draws++;
    const h=B.readIchigoWanjieThrowHitVO(p,s),r=p.attackArea(s.frame,s.x,s.y,facing);if(Boolean(h)!==Boolean(r)||!p.bodyArea(s.frame,s.x,s.y,facing))throw Error("wrong marker");if(h)hits.push([facing,s.frame,h.id,h.power,h.hitType,h.hitx,h.hurtType,r.width]);
    if(s.qiDelta||s.velocity!==null||s.damping!==null||s.cues.length)events.push([facing,s.frame,s.qiDelta,s.velocity,s.damping,s.cues]);
    if(B.stepIchigoWanjieThrow(p,s,{animation:true,worldRan:false})!==s)throw Error("advanced under freeze");
    s=B.stepIchigoWanjieThrow(p,s,{animation:true});
   }
  }
  return {draws,min,hits,events,pcm:[p.sound(465).length,p.sound(465,1).length,p.sound(495).length,p.sound(496).length]};
 });
 assert.equal(result.draws,84);assert(result.min>0);assert.deepEqual(result.pcm,[12750,8261,20000,21946]);
 assert.deepEqual(result.hits.filter(h=>h[0]===1).map(h=>h.slice(1,7)),[[461,"sh1",0,11,0,0],[462,"sh1",0,11,0,0],[466,"sh12",50,3,5,0],[467,"sh12",50,3,5,0],[490,"sh2",0,11,0,0],[491,"sh2",0,11,0,0],[496,"sh22",150,6,3,1],[497,"sh22",150,6,3,1],[498,"sh22",150,6,3,1]]);
 assert.deepEqual(result.events.filter(e=>e[0]===1).map(e=>e.slice(1)),[[461,10,null,null,[]],[465,0,12,2.4,[794,319]],[490,20,null,null,[]],[494,0,48,null,[]],[495,0,null,null,[761]],[496,0,null,null,[867]],[499,0,null,6,[]]]);
 let refused=0;for(const path of ["stock-ichigo-wanjie-throw/manifest.json","stock-ichigo-wanjie-throw/actor.png","stock-ichigo-throw/throw-84.wav","stock-ichigo-throw/throw-319.wav","stock-ichigo-throw2/throw-146.wav","stock-ichigo-wanjie-down-u/sound-867.wav"])for(const corrupt of [false,true]){
  const route="**/"+path;await page.route(route,async o=>{if(!corrupt)return o.abort();const response=await o.fetch(),buf=Buffer.from(await response.body());buf[buf.length>>>1]^=1;await o.fulfill({response,body:buf});});
  assert(await page.evaluate(async()=>!await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieThrow()));await page.unroute(route);refused++;
 }
 console.log(JSON.stringify({...result,refused}));
}finally{await b.close();}
