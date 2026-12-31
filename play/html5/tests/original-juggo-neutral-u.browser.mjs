import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),external=[],errors=[];
 page.on("pageerror",e=>errors.push(e.message));await page.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await page.goto(new URL("core/original-stock-juggo.mjs",base).href);
 const r=await page.evaluate(async()=>{
  const m=await import("./original-stock-juggo.mjs"),p=await m.loadOriginalJuggoNeutralU();if(!m.isOriginalJuggoNeutralU(p)||m.isOriginalJuggoFirstJ(p))throw Error("wrong signed pack");
  const c=document.createElement("canvas");c.width=300;c.height=210;document.body.replaceChildren(c);const g=c.getContext("2d",{willReadFrequently:true});
  const run=(draw,f,fac)=>{g.clearRect(0,0,c.width,c.height);if(!draw(g,f,150,125,fac))throw Error("missing "+f);
   const pix=g.getImageData(0,0,c.width,c.height).data;let count=0;for(let i=3;i<pix.length;i+=4)if(pix[i])count++;return count;};
  const actor=[],shot=[],spec=[],audio=[];
  for(let f=312;f<=342;f++){
   if(p.attackArea(f,150,125,1))throw Error("actor must not deal projectile damage");
   actor.push([1,-1].map(q=>[run(p.draw,f,q),p.bodyArea(f,150,125,q)]));
   if(p.shotSpec(f))spec.push([f,p.shotSpec(f)]);
  }
  for(let f=1;f<=17;f++)shot.push([1,-1].map(q=>run(p.drawShot,f,q)));
  for(const id of [172,160]){const b=p.sound(id),ctx=new OfflineAudioContext(1,b.length,b.sampleRate),s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start();
   const raw=(await ctx.startRendering()).getChannelData(0);audio.push([b.length,b.sampleRate,b.numberOfChannels,raw.some(v=>Math.abs(v)>.005)]);}
  const deny=!p.draw(g,311,0,0,1)&&!p.draw(g,343,0,0,1)&&!p.drawShot(g,18,0,0,1)&&!p.drawShot(g,1,0,0,0)&&!p.shotSpec(315);
  p.dispose();return {actor,shot,spec,audio,deny,disposed:!m.isOriginalJuggoNeutralU(p)&&!p.shotSpec(314)&&!p.drawShot(g,1,150,125,1)};
 });
 assert.equal(r.actor.length,31);for(const [[a,l],[b,rr]] of r.actor){assert(a>0&&b>0);assert.equal(l.width,rr.width);assert(Math.abs(l.x+rr.x+l.width-300)<1e-9);}
 assert.equal(r.shot.length,17);assert(r.shot.slice(0,16).flat().every(n=>n>0));assert.deepEqual(r.shot[16],[0,0]);
 assert.deepEqual(r.spec.map(([f,s])=>[f,s.symbol,s.name,s.localX,s.localY,s.outerX,s.outerY,s.loop,s.hit,s.total]),[[314,171,"zh1atm",45.45,-54.2,-.65,-23.9,5,6,17],[322,171,"zh11atm",45.45,-59.2,-.65,-23.9,5,6,17]]);
 // F1 full bounds: #155 origin/scale plus #140 hitmc, transformed into the original actor space.
 for(const [i,[,s]] of r.spec.entries())for(const [k,value] of Object.entries({x:-33.25019989013672,y:i?24.92595977783203:24.929469299316406,width:45.76403503417969,height:36.7944390415214}))assert(Math.abs(s.bounds[k]-value)<1e-9);
 assert.deepEqual(r.audio,[[6345,11025,1,true],[11520,11025,1,true]]);assert(r.deny&&r.disposed);
 for(const [n,path] of ["manifest.json","actor.png","sound-172.wav","sound-160.wav"].entries()){
  const glob="**/stock-juggo-neutral-u/"+path;let blocked=0;await page.route(glob,async rt=>{blocked++;if(n%2===0)return rt.abort();const response=await rt.fetch(),buf=await response.body();buf[buf.length-1]^=1;return rt.fulfill({response,body:buf});});
  assert(await page.evaluate(async()=>!(await (await import("./original-stock-juggo.mjs")).loadOriginalJuggoNeutralU()))&&blocked,path);await page.unroute(glob);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({actorDraws:62,shotFrames:r.shot.length,shotDraws:34,spec:r.spec,audio:r.audio,negative:4}));
}finally{await browser.close();}
