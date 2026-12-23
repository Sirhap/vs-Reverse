// Trusted neutral J on base Kakashi against the signed standing Ichigo art, not a complete ARC bout.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const touch of [false,true]){
  const page=await browser.newPage({hasTouch:touch,serviceWorkers:"block",viewport:{width:420,height:320}});
  await page.goto(new URL("core/stock-kakashi-first-j.mjs",root).href);
  await page.evaluate(async touch=>{
   const {enterKakashiFirstJ:enter,stepKakashiFirstJ:step,sampleKakashiFirstJContact:sample}=await import(location.href);
   const {loadOriginalKakashiFirstJ}=await import("./original-stock-kakashi.mjs"),{createStockWalk}=await import("./stock-walk.mjs");
   const {loadOriginalWalkPack,findOriginalWalkCell,isVerifiedOriginalWalkPack}=await import("./original-walk-pack.mjs");
   const {readStockFirstJFrame}=await import("./stock-first-j.mjs");
   const kakashi=await loadOriginalKakashiFirstJ(),walk=await loadOriginalWalkPack({expectedManifestSha256:"cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed"});
   if(!kakashi||!isVerifiedOriginalWalkPack(walk))throw Error("missing canonical art");
   document.body.innerHTML='<button>J</button><canvas width="300" height="200"></canvas>';
   const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true}),snd=new OfflineAudioContext(2,26000,44100);
   const facing=touch?-1:1,spawn=createStockWalk("kakashi",{x:150,y:150,facing});
   const target={fighterId:"ichigo",actorSymbol:642,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",grounded:true,alive:true,x:150+facing*24,y:150,facing:-facing};
   let held=false,s=null,clock=0;const hits=[],events=[],edges=[];
   const event=e=>{if(e.isTrusted&&(touch?e.pointerType==="touch":e.code==="KeyJ"))held=e.type==="pointerdown"||e.type==="keydown";};
   for(const type of touch?["pointerdown","pointerup","pointercancel"]:["keydown","keyup"])document.addEventListener(type,event);
   window.next=()=>{
    const anim=clock++%2===0;
    if(!s){if(!held)return null;s=enter(spawn,{attack:held},{alive:true,grounded:true});}
    else s=step(s,{animation:anim,input:{attack:held}});
    if(s.pose!=="attack")return s.frame;
    ctx.clearRect(0,0,300,200);
    ctx.save();ctx.translate(target.x,target.y);ctx.scale(target.facing,1);
    const c=findOriginalWalkCell(walk,"ichigo","stand",1+Math.floor(clock/2)%12);
    ctx.drawImage(walk.images.ichigo,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();
    if(!kakashi.draw(ctx,s.frame,s.x,s.y,facing)||!ctx.getImageData(75,70,150,110).data.some((v,i)=>i%4===3&&v))throw Error("missing fighter");
    const opts={animationTick:anim,opposingPair:true},hit=sample(kakashi,s,target,opts);
    if(hit){
     hits.push([hit.sourceFrame,hit.hitVO.power,hit.hitVO.hurtTime]);
     const a=kakashi.attackArea(s.frame,s.x,s.y,facing),b=readStockFirstJFrame("ichigo",1).body;
     const x=a.x+a.width-(target.facing===1?b.x:-b.x-b.width);
     for(const delta of [-.001,0,.001])edges.push(!!sample(kakashi,s,{...target,x:x+delta},opts));
     if(sample(kakashi,s,{...target,cachedBodyFrame:0},opts)||sample(kakashi,s,target,{...opts,animationTick:false}))throw Error("cold cache/poll accepted");
    }
    if(s.soundFrame){
     const a=snd.createBufferSource();a.buffer=kakashi.sound(s.soundFrame);a.connect(snd.destination);a.start((s.frame-140)/30);events.push(s.soundFrame);
    }
    return s.frame;
   };
   window.finish=async()=>{const rendered=await snd.startRendering(),samples=rendered.getChannelData(0);kakashi.dispose();walk.dispose();
    return {hits,edges,events,final:s.x,silent:samples.slice(0,5880).every(v=>v===0),audible:samples.slice(5880).some(v=>Math.abs(v)>.05)};};
  },touch);
  const cdp=touch?await page.context().newCDPSession(page):null,button=await page.getByText("J",{exact:true}).boundingBox();
  const press=async d=>{if(touch)await cdp.send("Input.dispatchTouchEvent",{type:d?"touchStart":"touchEnd",touchPoints:d?[{x:button.x+4,y:button.y+4}]:[]});else await page.keyboard[d?"down":"up"]("j");};
  await press(true);assert.equal(await page.evaluate(()=>window.next()),140);await press(false);
  const r=await page.evaluate(async()=>{let n=0;while(window.next()!==1&&++n<45);return window.finish();});
  assert.deepEqual(r.hits,[[143,30,300],[144,30,300]]);assert.deepEqual(r.edges,[true,false,false,true,false,false]);assert.deepEqual(r.events,[144]);
  assert.equal(r.final,150+(touch?-15:15));assert(r.silent&&r.audible);
  console.log(touch?"touch":"keyboard",r);await page.close();
 }
}finally{await browser.close();}
