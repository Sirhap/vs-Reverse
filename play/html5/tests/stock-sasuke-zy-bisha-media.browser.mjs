import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await br.newPage();await p.goto(new URL("core/stock-sasuke-zy-bisha-media.mjs",url).href);
 await p.evaluate(async()=>{
  const {createSasukeZyBishaPlayback}=await import(location.href),{createSasukeZyJ3Media}=await import("./stock-sasuke-zy-media.mjs"),{loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{loadOriginalNarutoJ1Fx}=await import("./original-naruto-j1-fx.mjs"),{loadOriginalFirstJFx}=await import("./original-first-j-fx.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),fist=await loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"}),slash=await loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"});
  const b=createSasukeZyBishaPlayback(e),m=createSasukeZyJ3Media(e,{fist,slash,rng:()=>0.25});if(!b||!m)throw Error("source media admission");
  window.testPcm=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer)testPcm.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);return start.apply(this,a);};
  const el=document.createElement("button");el.textContent="Unlock";document.body.append(el);el.onclick=()=>{b.unlock();m.unlock();};
  window.zyMedia={b,m,e};
 });await p.getByText("Unlock",{exact:true}).click();
 const r=await p.evaluate(async()=>{
  const {b,m,e}=zyMedia,{enterSasukeZyBisha:enter,stepSasukeZyBisha:step}=await import("./stock-sasuke-zy-bisha.mjs");
  const host={x:350,y:570,facing:1,id:"sasuke_zy",actorSymbol:966,slot:"p2",alive:true,grounded:true,pose:"idle",actionState:0,active:"move",qi:100,vecX:0},target={x:450,y:570,id:"ichigo",slot:"p1",actionState:21,facing:-1},camera={zoom:1};
  const canvas=new OffscreenCanvas(800,600),ctx=canvas.getContext("2d",{willReadFrequently:true}),ret=[];
  for(const up of [false,true]){
   const pack=up?e.zyUpperBisha:e.zyGroundBisha;let s=enter(e,host,{super:true,up}),paints=0,face=0;
   while(s.pose!=="idle"){s=step(pack,s,{animation:true,worldRan:!s.casterOnly,target});const a={...host,...s,zyBisha:s};b.advance(true,a,target,camera);
    if(b.hidden()){ctx.clearRect(0,0,800,600);b.drawBack(ctx);face+=Number(ctx.getImageData(0,100,800,350).data.some((v,i)=>i%4!==3&&v));}
    if(s.pose!=="idle"){ctx.clearRect(0,0,800,600);pack.draw(ctx,s.frame,400,550,s.facing);paints+=Number(ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v));}
   }ret.push([up,face,paints]);
  }
  const {enterSasukeZySuperBisha:enterSuper,stepSasukeZySuperBisha:stepSuper,spawnSasukeZyKirin:spawn,stepSasukeZyKirin:advance}=await import("./stock-sasuke-zy-super-bisha.mjs");
  let s=enterSuper(e,{...host,qi:300},{super:true,down:true}),child=null,superFace=0,kirinPaint=0;
  const p=e.zySuperBisha;while(s.pose!=="idle"||child){
   if(s.pose!=="idle")s=stepSuper(p,s,{animation:true,worldRan:!s.casterOnly});
   if(child)child=advance(p,child,{animation:true});if(s.spawn)child=spawn(p,s,{...host,...s},target,729);
   const a={...host,...s,zySuperBisha:s,zyKirin:child?[child]:[]};b.advance(true,a,target,camera);
   if(b.hidden()){ctx.clearRect(0,0,800,600);b.drawBack(ctx);superFace+=Number(ctx.getImageData(0,100,800,350).data.some((v,i)=>i%4!==3&&v));}
   if(child){ctx.clearRect(0,0,800,600);b.drawShots(ctx,a);kirinPaint+=Number(ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v));}
  }
  for(const [id,hitType,kind] of [["bs1",9,"hit"],["bs",4,"hit"],["sbs",7,"hit"],["bs",4,"block"],["sbs",7,"block"],["cbs1",9,"hit"],["cbs",5,"hit"]]){
   const h={id,hitType,attacker:"p2",target:"p1",kind,hitCenter:{x:450,y:450},facing:1};m.step(true,[h],{p2:host,p1:target},{p2:host,p1:target});ctx.clearRect(0,0,800,600);m.draw(ctx);
   if(!ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v))throw Error("source contact not painted");
  }
  const read=b.read();b.dispose();m.dispose();return {ret,read,superFace,kirinPaint,pcm:testPcm};
 });console.log(JSON.stringify(r));assert(r.ret.every(x=>x[1]>0&&x[2]>20));assert.equal(r.superFace,31);assert.equal(r.kirinPaint,35);assert.equal(r.read.ink,0);assert.equal(r.read.color,16777215);for(const v of [17792,9792,28375,13759,8261,50840,51350,29952,74198,14452,91196])assert(r.pcm.some(p=>p[0]===v),String(v));
}finally{await br.close();}
