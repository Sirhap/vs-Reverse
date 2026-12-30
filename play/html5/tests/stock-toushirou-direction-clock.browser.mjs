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
  const [pack,chainPack,wrong]=await Promise.all([M.loadOriginalToushirouDirection(),M.loadOriginalToushirouJ23(),W.loadOriginalToushirouWanjieFirstJ()]);
  const j={attack:true},up={...j,up:true},down={...j,down:true},out=[];
  const expect=(yes,which)=>{if(!yes)throw Error(which);};
  for(const facing of [1,-1])for(const animation of [false,true]){
   const idle={id:"toushirou",actorSymbol:612,active:"move",pose:"idle",x:200,y:570,vecX:0,vecY:0,frame:1,grounded:true,alive:true,facing,qi:0,energy:0};
   const actor=s=>s?{...idle,...s,candidateJ:s,active:"candidate-j"}:idle;
   const advance=(s,input={},anim=true)=>C.tickToushirouDirection(pack,actor(s),input,{animation:anim});
   const to=(s,f)=>{while(s.frame<f&&s.frame!==1)s=advance(s);expect(s.frame===f,"missing "+f);return s;};
   const check=(s,input,f)=>{const n=advance(s,input,animation);expect(n?.frame===f+Number(animation),"grant "+s.frame);return n;};
   const denied=(s,input)=>expect(!advance(s,input,false)||advance(s,input,false).frame===s.frame,"early or expired "+s.frame);
   const hit=s=>C.readToushirouDirectionHitVO(pack,s)?.id??null;
   for(const bad of [wrong,chainPack,{...pack}])expect(!C.tickToushirouDirection(bad,idle,up),"unsigned direction");
   for(const patch of [{alive:false},{grounded:false},{actorSymbol:894},{move:{jumpState:{}}}])expect(!C.tickToushirouDirection(pack,{...idle,...patch},down),"ineligible");
   const walk={...idle,pose:"walk",frame:10,vecX:8*facing};
   expect(!C.tickToushirouDirection(pack,walk,down)&&C.tickToushirouDirection(pack,walk,up)?.x===200+4*facing,"setMoveAction only grants skill2");
   const a=C.enterToushirouFirstJ(idle,j,idle),next=(s,input={})=>C.stepToushirouFirstJ(s,{input,animation:true,chainPack});
   const reach=(s,f)=>{while(s.frame<f)s=next(s);return s;};
   const j2=next(reach(a,156),j),j3=next(reach(j2,176),j);
   denied(reach(j2,175),up);check(reach(j2,176),up,249);check(reach(j2,181),up,249);denied(reach(j2,182),up);
   denied(reach(j3,200),down);check(reach(j3,201),down,215);check(reach(j3,207),down,215);denied(reach(j3,208),down);
   const s=advance(null,down,animation),w=advance(null,up,animation);
   expect(s.frame===215+Number(animation)&&w.frame===249+Number(animation),"floor entry");
   const f222=to(s,222),f255=to(w,255),f262=to(w,262);
   expect(f222.shine===4312815&&hit(f222)==="kj1"&&hit(to(s,236))==="kj1"&&!hit(to(s,237)),"kj1 shape");
   expect(hit(to(w,260))==="kj21"&&hit(to(w,265))==="kj2","up attack");
   expect(f255.vecX===16*facing&&f255.dampingX===1.6&&advance(f255,{},false).x===f255.x+8*facing,"move");
   denied(to(w,261),up);denied(f262,j);denied(f262,down);check(to(w,268),up,282);denied(to(w,269),up);
   expect(C.tickToushirouDirection(pack,actor(f262),up,{worldRan:false})===f262,"paused");
   const branch=check(f262,up,282);
   expect(branch.vecX===16*facing&&branch.dampingX===1.6&&hit(to(branch,286))==="kj21"&&hit(to(branch,292))==="kj2","branch motion");
   for(const [state,qi,end,last] of [[s,216,238,246],[w,250,269,276],[branch,283,297,301]]){
    const q=to(state,qi);expect(q.qiDelta===10&&advance(q,{},false).qiDelta===0&&to(state,end).actionState===40&&advance(to(state,last)).frame===1,"clocks");
   }
   out.push([facing,animation,s.frame,w.frame,branch.frame,to(branch,283).soundFrame]);
  }
  pack.dispose();chainPack.dispose();wrong.dispose();return out;
 });
 assert.equal(results.length,4);assert(results.every(a=>a[5]===283));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify(results));
}finally{await b.close();}
