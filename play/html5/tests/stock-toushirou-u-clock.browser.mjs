import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/stock-toushirou-first-j.mjs",base).href);
 const results=await p.evaluate(async()=>{
  const C=await import("./stock-toushirou-first-j.mjs"),M=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [pack,wrong]=await Promise.all([M.loadOriginalToushirouU(),M.loadOriginalToushirouDirection()]);
  const expect=(yes,which)=>{if(!yes)throw Error(which);},out=[];
  for(const facing of [1,-1])for(const animation of [false,true]){
   const idle={id:"toushirou",actorSymbol:612,active:"move",pose:"idle",x:200,y:570,vecX:0,vecY:0,frame:1,grounded:true,alive:true,facing,qi:0,energy:0};
   const u={skill:true},actor=s=>s?{...idle,...s,candidateJ:s,active:"candidate-j"}:idle;
   const tick=(s,anim=true,input=u)=>C.tickToushirouU(pack,actor(s),input,{animation:anim});
   for(const bad of [wrong,{...pack}])expect(!C.tickToushirouU(bad,idle,u),"unsigned");
   for(const patch of [{actorSymbol:894},{alive:false},{grounded:false},{move:{jumpState:{}}}])expect(!C.tickToushirouU(pack,{...idle,...patch},u),"ineligible");
   for(const key of ["up","down","attack","super"])expect(!tick(null,true,{...u,[key]:true}),"wrong chord");
   const walk={...idle,pose:"walk",frame:10,vecX:8*facing};
   expect(C.tickToushirouU(pack,walk,u)?.x===200+4*facing,"walk");
   let j=C.enterToushirouFirstJ(idle,{attack:true},idle);
   while(j.frame<161){
    j=C.stepToushirouFirstJ(j,{animation:true});
    expect(!!tick(j,animation)===(j.frame>=156&&j.frame<161),"J1 grant "+j.frame);
   }
   let s=tick(null,animation),gain=0;
   const cues=[],hits=[];
   expect(s.frame===315+Number(animation),"start");
   for(let n=0;n<65&&s.frame!==1;n++){
    const f=s.frame;
    expect(C.tickToushirouU(pack,actor(s),u,{worldRan:false})===s,"pause");
    expect(s.isCross===(f>=319&&f<326)&&s.steelBody===(f>=319&&f<339)&&s.shadow===(f>=319&&f<337),"flags "+f);
    expect(s.actionState===(f<339?11:40)&&s.dampingX===(f<326?0:.8),"endAct");
    if(f===319)expect(s.shine===11593976&&s.vecX===16*facing,"launch");
    if(f===326)expect(s.vecX===16*facing&&s.x===200+112*facing,"F326");
    if(s.soundFrame)cues.push(s.soundFrame);
    gain+=s.qiDelta;
    const h=C.readToushirouUHitVO(pack,s);
    if(h){expect(h.power===25&&h.hitType===4&&h.hurtType===Number(f>=335)&&h.id===(f<335?"zh1":"zh12"),"hit");hits.push(f);}
    expect(!C.readToushirouUHitVO(pack,{...s}),"copied state");
    const half=tick(s,false);expect(!half.qiDelta&&!half.soundFrame&&!half.shine,"duplicate");
    s=tick(half);
   }
   expect(s.frame===1&&gain===5&&cues.join()==="317,320"&&hits.join()===Array.from({length:18},(_,i)=>321+i).join(),"timeline");
   out.push({facing,animation,gain,cues,x:s.x});
  }
  pack.dispose();wrong.dispose();return out;
 });
 assert.equal(results.length,4);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify(results));
}finally{await b.close();}
