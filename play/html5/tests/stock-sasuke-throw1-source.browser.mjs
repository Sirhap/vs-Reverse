import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-throw1.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalSasukeThrow1:load,isOriginalSasukeThrow1:is}=await import(location.href);
  const {loadOriginalSasukeThirdJ}=await import("./original-stock-sasuke-third-j.mjs");
  if(await load({}))throw Error("foreign source");
  const j=await loadOriginalSasukeThirdJ(),s=await load(j);if(!is(s))throw Error("source admission");
  const cv=document.createElement("canvas");cv.width=420;cv.height=240;const ctx=cv.getContext("2d"),paints=[],markers=[],voices=[];
  for(const dir of [-1,1])for(let f=487;f<=501;f++){
   ctx.clearRect(0,0,420,240);s.draw(ctx,f,210,125,dir);
   const raw=ctx.getImageData(0,0,420,240).data;if(!raw.some((v,i)=>i%4===3&&v>0))throw Error("empty "+f);
   paints.push([f,dir]);
   const body=s.area(f,210,125,dir,"bdmn");if(!body||Math.abs(body.width-21529*1319/65536/20)>1e-8)throw Error("wrong body");
   for(const name of ["sh1atm","sh12atm"])if(s.area(f,210,125,dir,name))markers.push([f,dir,name,s.area(f,210,125,dir,name)]);
   const v=s.soundAt(f);if(v)voices.push([f,v.numberOfChannels,v.sampleRate,v.length,v===j.sound(118)]);
  }
  const ref=document.createElement("canvas");ref.width=cv.width;ref.height=cv.height;const rc=ref.getContext("2d");
  for(const direction of [-1,1])for(const [f,jf] of [[492,227],[493,229],[495,231],[497,233],[499,235],[501,244]]){
   ctx.clearRect(0,0,420,240);rc.clearRect(0,0,420,240);
   s.draw(ctx,f,210,125,direction);j.draw(rc,jf,210-.25*direction,125,direction);
   const a=ctx.getImageData(0,0,420,240).data,b=rc.getImageData(0,0,420,240).data;
   if(!a.every((x,i)=>x===b[i]))throw Error("Wrong source #548 shared-shape placement "+f);
  }
  const sample=s.soundAt(492);if(!sample.getChannelData(0).some(x=>x!==0))throw Error("silent source");
  for(const f of [486,502])if(s.draw(ctx,f,0,0,1)||s.soundAt(f)||s.area(f,0,0,1,"bdmn"))throw Error("bad boundary");
  s.dispose();if(is(s)||!j.sound(118))throw Error("borrowed J3 disposal");
  const again=await load(j);j.dispose();if(is(again)||again.draw(ctx,487,10,10,1)||again.soundAt(492))throw Error("dependency lifetime");again.dispose();
  return {paints:paints.length,markers,voices};
 });
 assert.equal(out.paints,30);assert.deepEqual(out.voices,[[492,2,22050,8261,true],[492,2,22050,8261,true]]);
 assert.deepEqual(out.markers.map(x=>x[0]),[488,489,493,494,488,489,493,494]);
 for(let i=0;i<4;i++){
  const [f,,name,l]=out.markers[i],[,,,r]=out.markers[i+4];
  assert.equal(name,f<490?"sh1atm":"sh12atm");assert(Math.abs(l.x+r.x+r.width-420)<1e-8);
  assert(Math.abs(r.width-(f<490?43951:69086)*1319/65536/20)<1e-8&&Math.abs(r.height-70498*810*65582/65536**2/20)<1e-8);
 }
 for(const path of ["stock-sasuke-throw1/capture.png","stock-sasuke-throw1/manifest.json","stock-sasuke-third-j/third-j.png","stock-sasuke-third-j/sound-118.wav"]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+path,r=>r.abort());await q.goto(new URL("core/original-stock-sasuke-throw1.mjs",root).href);
  assert.equal(await q.evaluate(async()=>{const j=await(await import("./original-stock-sasuke-third-j.mjs")).loadOriginalSasukeThirdJ();return (await import(location.href)).loadOriginalSasukeThrow1(j);}),null);await q.close();
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
