import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const missing of [null,"stock-catch-hit/catch-hit.png","stock-catch-hit/catch-hit.wav","stock-heavy-hit-effects/heavy-hit.png","stock-rukia-j3-impact-audio/impact.wav"]){
  const p=await b.newPage();let unrelated=0;await p.route("**/naruto-hurt.wav",r=>{unrelated++;return r.abort()});if(missing)await p.route("**/"+missing,r=>r.abort());
  await p.goto(new URL("assets/stock-renji-throw1/manifest.json",url).href);
  const result=await p.evaluate(async root=>{
   const h=await import(root+"original-stock-heavy-hit.mjs"),c=await import(root+"original-naruto-throw1.mjs"),a=await h.loadOriginalStockHeavyContact(),k=await c.loadOriginalNarutoThrow1Contact();
   const result={heavy:h.isOriginalStockHeavyContact(a),all:h.isVerifiedOriginalStockHeavyHit(a),capture:c.isOriginalNarutoThrow1Contact(k),sounds:[a?.audio[9]?.length??0,k?.audio.length??0],heavyCells:a?.frames.length??0,
    real:k&&[0,9,10].map(i=>!!k.read(i)),unrelated:a?Object.hasOwn(a.audio,1):false};
   a?.dispose();k?.dispose();return {...result,stale:h.isOriginalStockHeavyContact(a)||c.isOriginalNarutoThrow1Contact(k)};
  },new URL("core/",url).href);
  assert.equal(unrelated,0);assert.equal(result.all,false);assert.equal(result.stale,false);assert.equal(result.unrelated,false);
  assert.equal(result.heavy,!missing||missing.startsWith("stock-catch-hit"));assert.equal(result.capture,!missing||!missing.startsWith("stock-catch-hit"));
  if(!missing){assert.deepEqual(result.sounds,[8064,5344]);assert.equal(result.heavyCells,15);assert.deepEqual(result.real,[true,true,false]);}
  console.log(JSON.stringify([missing,result]));await p.close();
 }
 const p=await b.newPage();await p.goto(new URL("assets/stock-heavy-hit-effects/manifest.json",url).href);
 const full=await p.evaluate(async root=>{const m=await import(root+"original-stock-heavy-hit.mjs"),h=await m.loadOriginalStockHeavyHit();const sound=[h?.audio[1]?.length,h?.audio[9]?.length];const brands=[m.isVerifiedOriginalStockHeavyHit(h),m.isOriginalStockHeavyContact(h)];h?.dispose();return [sound,brands,m.isVerifiedOriginalStockHeavyHit(h)];},new URL("core/",url).href);
 assert.deepEqual(full,[[10944,8064],[true,false],false]);console.log(JSON.stringify(["original full lease",full]));await p.close();
}finally{await b.close();}
