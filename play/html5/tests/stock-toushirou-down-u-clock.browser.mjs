import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/stock-toushirou-first-j.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const C=await import("./stock-toushirou-first-j.mjs"),M=await import("./original-stock-toushirou.mjs"),[pack,wrong]=await Promise.all([M.loadOriginalToushirouDownU(),M.loadOriginalToushirouU()]);
  if(!M.isOriginalToushirouDownU(pack))throw Error("missing original down U");
  const out=[],expect=(yes,which)=>{if(!yes)throw Error(which);};
  for(const facing of [1,-1])for(const animation of [false,true]){
   const a={id:"toushirou",actorSymbol:612,active:"move",pose:"idle",frame:1,x:200,y:570,vecX:0,vecY:0,facing,grounded:true,alive:true,qi:0,energy:0},input={down:true,skill:true};
   const actor=s=>s?{...a,...s,active:"candidate-j",candidateJ:s}:a;
   const tick=(s,anim=false,i=input)=>C.tickToushirouDownU(pack,actor(s),i,{animation:anim});
   for(const q of [wrong,{...pack}])expect(!C.tickToushirouDownU(q,a,input),"wrong group");
   for(const patch of [{actorSymbol:894},{alive:false},{grounded:false},{pose:"walk",frame:10,vecX:8*facing},{pose:"guard",active:"guard",frame:849},{move:{jumpState:{}}}]){
    expect(!C.tickToushirouDownU(pack,{...a,...patch},input),"unsigned entry");
   }
   for(const i of [{skill:true},{down:true},{...input,up:true},{...input,attack:true},{...input,super:true},{...input,catch:true}])expect(!tick(null,true,i),"wrong chord");
   expect(!C.tickToushirouDownU(pack,a,input,{enabled:false}),"disabled");
   let j=C.enterToushirouFirstJ(a,{attack:true},a);
   while(j.frame<161){j=C.stepToushirouFirstJ(j,{animation:true});expect(!C.tickToushirouDownU(pack,actor(j),input),"no invented chain grant "+j.frame);}
   let s=tick(null,animation),gain=0;const frames=[],cues=[],hits=[],flashes=[];
   expect(s.frame===375+Number(animation),"native entry");
   while(s.frame!==1){
    expect(s.x===200&&s.vecX===0&&s.vecY===0&&s.actionState===(s.frame<409?11:40),"stationary native clock");
    expect(C.tickToushirouDownU(pack,actor(s),input,{worldRan:false,animation:true})===s,"pause");
    gain+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);if(s.shines.length)flashes.push([s.frame,s.shines]);
    const vo=C.readToushirouDownUHitVO(pack,s);
    if(vo)hits.push([s.frame,vo]);expect(!C.readToushirouDownUHitVO(pack,{...s}),"copied receipt");
    frames.push(s.frame);const half=tick(s,false,{skill:false,down:false});
    expect(!half.qiDelta&&!half.soundFrame&&!half.shines.length,"nonanimation duplicate");
    s=tick(half,true,{skill:false,down:false});
    if(frames.length>45)throw Error("missed idle");
   }
   out.push({facing,animation,gain,cues,flashes,hits,frames:[frames[0],frames.at(-1)],idle:s.frame});
  }
  pack.dispose();wrong.dispose();return out;
 });
 for(const r of result){
  assert.equal(r.gain,10);assert.deepEqual(r.cues,[376,395]);assert.deepEqual(r.flashes,[[395,[{color:16777215,alpha:30},{color:4312815,alpha:20}]],[399,[{color:16777215,alpha:30}]]]);
  assert.deepEqual(r.hits.map(q=>q[0]),[397,398,399]);
  for(const [,vo] of r.hits)assert.deepEqual(vo,{id:"zh2",power:50,hitType:8,hitx:2,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true});
  assert.deepEqual(r.frames,[375+Number(r.animation),415]);assert.equal(r.idle,1);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(result));
}finally{await b.close();}
