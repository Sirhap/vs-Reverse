import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),external=[],errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():(external.push(r.request().url()),r.abort()));await page.goto(new URL("core/original-stock-juggo.mjs",base).href);
 const r=await page.evaluate(async()=>{
  const m=await import("./original-stock-juggo.mjs"),[p,d,c]=await Promise.all([m.loadOriginalJuggoUpU(),m.loadOriginalJuggoDirectionJ(),m.loadOriginalJuggoChain()]);
  if(!m.isOriginalJuggoUpU(p)||!m.isOriginalJuggoDirectionJ(d)||m.isOriginalJuggoUpU(d)||m.isOriginalJuggoNeutralU(p))throw Error("wrong source");
  const can=document.createElement("canvas");can.width=420;can.height=360;const ctx=can.getContext("2d",{willReadFrequently:true});document.body.replaceChildren(can);
  const draw=ctx.drawImage;let cells=[];ctx.drawImage=function(...a){cells.push([...a.slice(1,5),this.getTransform().a,this.getTransform().b,this.getTransform().c,this.getTransform().d]);return draw.apply(this,a);};
  const frames=[];for(let f=465;f<=487;f++){const row=[];for(const dir of [1,-1]){
   cells=[];ctx.clearRect(0,0,420,360);if(!p.draw(ctx,f,210,210,dir))throw Error("blank signed row");
   const raw=ctx.getImageData(0,0,420,360).data;let n=0;for(let k=3;k<raw.length;k+=4)if(raw[k])n++;
   row.push({cells,n,body:p.bodyArea(f,210,210,dir),hit:p.attackArea(f,210,210,dir),id:p.attackId(f)});
  }frames.push(row);}
  const audio=[];for(const [f,shared] of [[467,d.sound(284)],[471,c.sound(167)]]){const b=p.sound(f);if(b.length!==shared.length||b.sampleRate!==shared.sampleRate||!b.getChannelData(0).every((v,i)=>v===shared.getChannelData(0)[i]))throw Error("not original shared sound");
   const ac=new OfflineAudioContext(1,b.length,b.sampleRate),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start();const rendered=await ac.startRendering();audio.push([b.length,b.sampleRate,b.numberOfChannels,rendered.getChannelData(0).some(v=>Math.abs(v)>.005)]);}
  const deny=[!p.draw(ctx,464,210,210,1),!p.draw(ctx,488,210,210,1),!p.sound(470),!p.attackId(474)];p.dispose();d.dispose();c.dispose();return {frames,audio,deny:[...deny,!m.isOriginalJuggoUpU(p)]};
 });
 assert.equal(r.frames.length,23);const near=(a,b)=>assert(Math.abs(a-b)<1e-7);
 for(const [i,row] of r.frames.entries()){
  const f=i+465,hit1=f>=470&&f<=472,hit2=f>=475&&f<=477,layer=f>=471&&f<=478;
  for(const [j,v] of row.entries()){
   const face=j?-1:1;assert(v.n>0);assert.equal(v.cells.length,layer?2:1);assert.equal(Boolean(v.body),f>=469);assert.equal(v.id,hit1?"zh3":hit2?"zh32":null);
   if(layer){const a=v.cells[1];near(a[4],face*34632/65536);near(a[5],-34632/65536*65582/65536);near(a[6],-face*34632/65536);}
   if(!hit1&&!hit2){assert.equal(v.hit,null);continue;}
   const [xs,ys,tx,ty]=hit1?[99212,194844,-609,-1648]:[110688,136996,-911,-1637],left=(tx-13)/20,width=xs/65536*1319/20;
   near(v.hit.x,210+(face===1?left:-left-width));near(v.hit.y,210-478/20+ty/20*65582/65536);near(v.hit.width,width);near(v.hit.height,ys/65536*810/20*65582/65536);
  }
 }
 assert.deepEqual(r.audio,[[8096,11025,1,true],[4130,11025,1,true]]);assert(r.deny.every(Boolean));
 for(const path of ["stock-juggo-up-u/manifest.json","stock-juggo-up-u/actor.png","stock-juggo-direction-j/sound-143.wav","stock-juggo-chain/sound-67.wav"]){
  let count=0;const glob="**/assets/"+path;await page.route(glob,r=>{count++;return r.abort();});
  assert(await page.evaluate(async()=>!(await (await import("./original-stock-juggo.mjs")).loadOriginalJuggoUpU()))&&count,path);await page.unroute(glob);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({root:23,draws:46,overlays:8,hits:[470,471,472,475,476,477],emptyBody:[465,466,467,468],audio:r.audio,rejected:4}));
}finally{await browser.close();}
