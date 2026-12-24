import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"}),errors=[],outside=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-arcade-orihime-resources.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const [R,P,H,G,F,K]=await Promise.all(["original-arcade-orihime-resources","stock-arcade-orihime-presentation","stock-arcade-orihime-host","original-garra-effects","original-garra-audio","original-kon-effects"].map(id=>import("./"+id+".mjs")));
  const pack=await R.loadOriginalArcadeOrihime({id:"orihime",seat:2});if(!R.isOriginalArcadeOrihime(pack))throw Error("Original P2 Orihime source rejected");
  const media=P.createArcadeOrihimePresentation(pack);if(!media)throw Error("Original P2 Orihime presentation rejected");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d",{willReadFrequently:true});
  media.draw(ctx,{actor:{frame:50,x:300,y:570,direct:1},effects:[]});
  let colored=0;const a=ctx.getImageData(200,450,200,150).data;for(let i=3;i<a.length;i+=4)if(a[i])colored++;
  const out={face:[pack.face("small").width,pack.face("big").width],marker:pack.actor.heal(50),pcm:[28,31].map(f=>pack.actor.sound(f).length),colored,
   verified:[G.isVerifiedOriginalGarraEffects(pack.common.effects),F.isVerifiedOriginalGarraAudio(pack.common.audio),K.isVerifiedOriginalKonEffects(pack.common.common)],
   copied:R.isOriginalArcadeOrihime({...pack}),wrong:await R.loadOriginalArcadeOrihime({id:"orihime",seat:1}),
   fakeHost:H.createArcadeOrihimeHost({resources:{enemyOrihime:pack},receipts:[]})};
  media.dispose();pack.dispose();out.retired=R.isOriginalArcadeOrihime(pack);return out;
 });
 assert.deepEqual(result.face,[50,245]);assert.deepEqual(result.pcm,[4130,51264]);assert(result.colored>100);
 assert.deepEqual(result.verified,[true,true,true]);assert.equal(result.copied,false);assert.equal(result.wrong,null);assert.equal(result.fakeHost,null);assert.equal(result.retired,false);
 const missing=[];
 for(const path of ["stock-orihime-assist/actor.png","stock-orihime-assist/orihime-b.png","stock-orihime-assist/sound-20.wav","garra-effects/naruto-portal.png","kon-effects/flash.png"]){
  const src="**/assets/"+path;let blocked=0;await p.route(src,r=>{blocked++;return r.abort();});
  const admitted=await p.evaluate(async()=>!!(await(await import("./original-arcade-orihime-resources.mjs")).loadOriginalArcadeOrihime({id:"orihime",seat:2})));
  await p.unroute(src);assert(blocked>0,path);assert(!admitted,path);missing.push({path,blocked,admitted});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);console.log(JSON.stringify({result,missing}));
}finally{await browser.close();}
