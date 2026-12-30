import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/stock-toushirou-first-j.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const C=await import("./stock-toushirou-first-j.mjs"),M=await import("./original-stock-toushirou.mjs"),{XIANSHI_STAGE}=await import("./xianshi-stage.mjs");
  const [pack,wrong,chain]=await Promise.all([M.loadOriginalToushirouUpU(),M.loadOriginalToushirouU(),M.loadOriginalToushirouJ23()]);
  if(!M.isOriginalToushirouUpU(pack))throw Error("source");
  const out=[],expect=(yes,which)=>{if(!yes)throw Error(which);};
  for(const facing of [1,-1])for(const animation of [false,true]){
   const a={id:"toushirou",actorSymbol:612,active:"move",pose:"idle",frame:1,x:520,y:570,vecX:0,vecY:0,facing,grounded:true,alive:true,qi:0,energy:0},input={up:true,skill:true},cfg={stage:XIANSHI_STAGE,speedPlus:.5};
   const actor=s=>s?{...a,...s,active:"candidate-j",candidateJ:s}:a;
   const tick=(s,anim=false,i=input)=>C.tickToushirouUpU(pack,actor(s),i,{...cfg,animation:anim});
   for(const wrongPack of [wrong,{...pack}])expect(!C.tickToushirouUpU(wrongPack,a,input,cfg),"wrong brand");
   for(const patch of [{actorSymbol:894},{grounded:false},{alive:false},{move:{jumpState:{}}},{inAir:true}])expect(!C.tickToushirouUpU(pack,{...a,...patch},input,cfg),"wrong entry");
   for(const i of [{skill:true},{up:true},{...input,down:true},{...input,attack:true},{...input,super:true}])expect(!tick(null,false,i),"wrong input");
   const walk={...a,pose:"walk",frame:10,vecX:8*facing};expect(C.tickToushirouUpU(pack,walk,input,cfg)?.x===520+4*facing,"native walk grant");
   let j=C.enterToushirouFirstJ(a,{attack:true},a);
   const to=(s,f)=>{for(let i=0;i<100&&s.frame<f;i++)s=C.stepToushirouFirstJ(s,{animation:true,chainPack:chain});expect(s.frame===f,"J grant "+f);return s;};
   j=to(j,156);expect(!tick(j,animation),"wrong J1 grant");j=C.stepToushirouFirstJ(j,{input:{attack:true},chainPack:chain});j=to(j,176);
   expect(!tick(j,animation),"wrong J2 grant");j=C.stepToushirouFirstJ(j,{input:{attack:true},chainPack:chain});j=to(j,200);expect(!tick(j,animation),"early J3");
   j=to(j,201);expect(tick(j,animation)?.frame===432+Number(animation),"native J3 grant");j=to(j,208);expect(!tick(j,animation),"expired J3");
   let s=tick(null,animation),gain=0,minY=a.y;const cues=[],hits=[],trajectory=[],launch=[];
   for(let i=0;i<90&&s.phase==="acting";i++){
    expect(C.tickToushirouUpU(pack,actor(s),input,{...cfg,worldRan:false,animation:true})===s,"pause");
    gain+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);const hit=C.readToushirouUpUHitVO(pack,s);
    if(hit)hits.push([s.frame,hit]);
    expect(!C.readToushirouUpUHitVO(pack,{...s}),"copied receipt");
    if(s.frame===440){expect(s.vecX===12*facing&&s.vecY===-16&&s.dampingX===.4&&s.dampingY===.4&&s.shadow,"native launch");launch.push([s.x,s.y]);}
    minY=Math.min(minY,s.y);
    const half=tick(s,false,{});expect(!half.qiDelta&&!half.soundFrame,"duplicate nonanimation");
    if(s.frame===440){expect(Math.abs(half.x-s.x-6*facing)<1e-8&&Math.abs(half.y-s.y+8)<1e-8,"first raw displacement");}
    trajectory.push([s.frame,s.y,s.inAir]);s=tick(half,true,{});
   }
   expect(s.frame===68&&s.fromFrame===458&&s.phase==="fall"&&!s.shadow&&s.jumpTimes===2&&s.vecX===0,"native idle/fall");
   expect(minY<520&&trajectory.some(q=>q[2]),"native elevated physics");
   out.push({facing,animation,gain,cues,hits,launch,minY,end:[s.x,s.y,s.inAir,s.frame,s.jumpTimes],trajectory});
  }
  pack.dispose();wrong.dispose();chain.dispose();return out;
 });
 assert.equal(result.length,4);
 for(const r of result){
  assert.equal(r.gain,5);assert.deepEqual(r.cues,[436,437]);assert.deepEqual(r.hits.map(q=>q[0]),Array.from({length:16},(_,i)=>440+i));
  for(const [,vo] of r.hits)assert.deepEqual(vo,{id:"zh3",power:40,hitType:4,hitx:6,hity:-7,hurtTime:500,hurtType:0,isBreakDef:false});
  assert.equal(r.end[3],68);assert.equal(r.end[4],2);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(result));
}finally{await b.close();}
