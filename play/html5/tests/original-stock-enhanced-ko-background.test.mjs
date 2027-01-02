import assert from "node:assert/strict";
import test from "node:test";
import {registerHooks} from "node:module";
import {readFileSync} from "node:fs";
const origin="http://bvn-enhanced-ko.test",root=new URL("../",import.meta.url);
const hooks=registerHooks({
 resolve(specifier,context,next){
  if(specifier.startsWith(origin+"/core/")||context.parentURL?.startsWith(origin+"/core/")&&specifier.startsWith("./"))
   return {url:new URL(specifier,context.parentURL??origin).href,shortCircuit:true};
  return next(specifier,context);
 },
 load(url,context,next){
  if(url.startsWith(origin+"/core/"))return {format:"module",source:readFileSync(new URL(url.slice(origin.length+1),root)),shortCircuit:true};
  return next(url,context);
 }
});
const {loadOriginalEnhancedKoBackground,isOriginalEnhancedKoBackground,readOriginalEnhancedKoBackgroundFrame}=await import(origin+"/core/original-stock-enhanced-ko-background.mjs");
test.after(()=>hooks.deregister());
test("enhanced KO signs four actual source cels, rejects modified bytes, fake packs, invalid frames and retirement",async()=>{
 const saved=new Map(["location","fetch","createImageBitmap"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let mode="good",closed=0;
 try{
  globalThis.location={origin};
  globalThis.fetch=async input=>{
   const url=new URL(input),isPng=url.pathname.endsWith(".png");assert(url.pathname.startsWith("/assets/stock-enhanced-ko-background/"));
   const bytes=Buffer.from(readFileSync(new URL(url.pathname.slice(1),root)));
   if((mode==="bad-image"&&isPng)||(mode==="bad-manifest"&&!isPng))bytes[bytes.length>>1]^=1;
   const reply=new Response(bytes,{headers:{"content-type":mode==="wrong-mime"?"text/plain":isPng?"image/png":"application/json"}});
   Object.defineProperty(reply,"url",{value:url.href});return reply;
  };
  globalThis.createImageBitmap=async blob=>{const bytes=Buffer.from(await blob.arrayBuffer());return {width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),close(){closed++;}};};
  const p=await loadOriginalEnhancedKoBackground();assert(isOriginalEnhancedKoBackground(p));
  assert.deepEqual([p.sourceFrames,p.cacheLength,p.hold,p.actualAnimationCallbacks],[5,4,60,61]);
  for(let i=0;i<4;i++){const f=readOriginalEnhancedKoBackgroundFrame(p,i);assert.deepEqual([f.frame,f.cell.shape,f.cell.sx,f.cell.sy,f.cell.sw,f.cell.sh,f.cell.x,f.cell.y],[i+1,703+2*i,i%2*800,Math.floor(i/2)*600,800,600,0,0]);}
  for(const i of [-1,4,5,0.5,NaN])assert.equal(p.read(i),null);
  assert(!isOriginalEnhancedKoBackground({...p}));assert.equal(readOriginalEnhancedKoBackgroundFrame({...p},0),null);
  p.dispose();p.dispose();assert.equal(closed,1);assert(!isOriginalEnhancedKoBackground(p));assert.equal(p.read(0),null);
  for(const corrupt of ["bad-image","bad-manifest","wrong-mime"]){mode=corrupt;assert.equal(await loadOriginalEnhancedKoBackground(),null);}
  mode="good";const ctrl=new AbortController();ctrl.abort();assert.equal(await loadOriginalEnhancedKoBackground({signal:ctrl.signal}),null);
 }finally{for(const [k,d] of saved)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
});
