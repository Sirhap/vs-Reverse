import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"}),external=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-juggo.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const m=await import("./original-stock-juggo.mjs");
  const [pack,j1,chain]=await Promise.all([m.loadOriginalJuggoDirectionJ(),m.loadOriginalJuggoFirstJ(),m.loadOriginalJuggoChain()]);
  if(!m.isOriginalJuggoDirectionJ(pack)||m.isOriginalJuggoDirectionJ(j1)||m.isOriginalJuggoDirectionJ(chain))throw Error("wrong source");
  const canvas=document.createElement("canvas");canvas.width=440;canvas.height=300;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage;let calls=[];
  ctx.drawImage=function(...a){calls.push({alpha:this.globalAlpha,cell:a.slice(1,5)});return draw.apply(this,a);};
  const ranges=[[195,209],[221,242],[258,276],[277,301]],frames={},checks=[],hits={},audio={};
  for(const [a,b] of ranges)for(let f=a;f<=b;f++){
   const values=[];for(const facing of [1,-1]){
    calls=[];ctx.clearRect(0,0,440,300);if(!pack.draw(ctx,f,220,220,facing,Math.max(0,f-195)))throw Error("source row "+f);
    let n=0;const rgba=ctx.getImageData(0,0,440,300).data;for(let i=3;i<rgba.length;i+=4)if(rgba[i])n++;
    values.push({n,calls,body:pack.bodyArea(f,220,220,facing),check:pack.checkerArea(f,220,220,facing),hit:pack.attackArea(f,220,220,facing)});
   }
   if(values[0].check)checks.push(f);if(values[0].hit)(hits[pack.attackId(f)]??=[]).push(f);
   if(!values[0].hit&&pack.attackId(f)!=null)throw Error("checker became damaging");
   frames[f]=values;
   const sample=pack.sound(f);if(sample){
    const out=new OfflineAudioContext(1,sample.length,sample.sampleRate),node=out.createBufferSource();node.buffer=sample;node.connect(out.destination);node.start();
    const pcm=(await out.startRendering()).getChannelData(0);audio[f]=[sample.sampleRate,sample.length,sample.numberOfChannels,pcm.some(x=>Math.abs(x)>.005)];
   }
  }
  const child=[];for(let i=0;i<4;i++){calls=[];ctx.clearRect(0,0,440,300);pack.draw(ctx,195,220,220,1,i);child.push(calls[0].cell);}
  const equal=(a,b)=>{a=a.getChannelData(0);b=b.getChannelData(0);return a.length===b.length&&a.every((v,i)=>v===b[i]);};
  const shared=[equal(pack.sound(264),j1.sound(121)),equal(pack.sound(285),chain.sound(167))];
  const blank=[194,210,220,243,257,302,138].every(f=>!pack.draw(ctx,f,220,220,1)&&!pack.bodyArea(f,220,220,1)&&!pack.checkerArea(f,220,220,1)&&!pack.attackArea(f,220,220,1)&&!pack.sound(f));
  pack.dispose();j1.dispose();chain.dispose();return {frames,checks,hits,audio,child,shared,blank,retired:!m.isOriginalJuggoDirectionJ(pack)};
 });
 const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
 const box=(m,face)=>{const sy=65582/65536,x=-13/20+m[2]/20,w=m[0]/65536*1319/20,y=-478/20+sy*m[3]/20,h=sy*m[1]/65536*810/20;return [220+(face===1?x:-x-w),220+y,w,h];};
 const sameBox=(actual,m,face)=>{if(m)Object.values(actual).forEach((v,i)=>near(v,box(m,face)[i]));else assert.equal(actual,null);};
 assert.deepEqual(result.checks,[...Array.from({length:14},(_,i)=>195+i),264,265,266,267]);assert.deepEqual(result.hits,{kj1:[224,225,226],kj2:[277,278],kj21:[285,286,287]});
 assert.equal(Object.keys(result.frames).length,81);
 for(const [frame,poses] of Object.entries(result.frames)){
  const f=+frame,check=f>=195&&f<209?[59168,73884,-209,-437]:f>=264&&f<=267?[19552,33674,176,-498]:null,
   hit=f>=224&&f<=226?[98840,73884,-1010,-437]:f>=277&&f<=278?[19552,33674,176,-498]:f>=285&&f<=287?[57379,62996,-526,-558]:null;
  for(const [i,row] of poses.entries()){
   assert(row.n>0);const face=i?-1:1;sameBox(row.body,[22003,90467,-226,-658],face);sameBox(row.check,check,face);sameBox(row.hit,hit,face);
   assert.equal(row.calls.length,f>=223&&f<=235?2:1);
   if(row.calls.length===2)near(row.calls[1].alpha,f===234?171/256:f===235?85/256:1);
  }
 }
 assert.deepEqual(result.child[0],result.child[1]);assert.deepEqual(result.child[2],result.child[3]);assert.notDeepEqual(result.child[0],result.child[2]);
 assert.deepEqual(result.audio,{197:[11025,8295,1,true],223:[11025,8944,1,true],264:[44100,8064,1,true],284:[11025,8096,1,true],285:[11025,4130,1,true]});
 assert.deepEqual(result.shared,[true,true]);assert(result.blank&&result.retired);
 const missing=["stock-juggo-direction-j/manifest.json","stock-juggo-direction-j/actor.png","stock-juggo-direction-j/sound-114.wav","stock-juggo-direction-j/sound-119.wav","stock-juggo-direction-j/sound-143.wav","stock-juggo-j1/sound-53.wav","stock-juggo-chain/sound-67.wav"];
 for(const path of missing){const r="**/assets/"+path;let blocked=0;await p.route(r,x=>{blocked++;return x.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-juggo.mjs")).loadOriginalJuggoDirectionJ()))&&blocked>0,path);await p.unroute(r);}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 const pixels=Object.values(result.frames).flatMap(a=>a.map(v=>v.n));
 console.log(JSON.stringify({frames:Object.keys(result.frames).length,draws:pixels.length,pixels:[Math.min(...pixels),Math.max(...pixels)],checks:result.checks,hits:result.hits,child:result.child,alpha:[234,235].map(f=>result.frames[f][0].calls[1].alpha),audio:result.audio,shared:result.shared,missing:missing.length}));
}finally{await browser.close();}
