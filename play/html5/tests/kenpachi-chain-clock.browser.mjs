import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),s=await import("./stock-kenpachi-first-j.mjs"),pack=await m.loadOriginalKenpachiChain(),first=await m.loadOriginalKenpachiFirstJ();
  const out=[];
  for(const face of [1,-1]){
   let q=s.enterKenpachiFirstJ({id:"kenpachi",actorSymbol:503,x:400,y:570,facing:face,pose:"idle",frame:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});const log=[];
   const march=(to,input={})=>{while(q.frame!==to){q=s.stepKenpachiFirstJ(q,{animation:true,input,chainPack:pack});log.push([q.frame,q.actionLabel,q.x,q.vecX,q.soundFrame,q.actionState]);if(log.length>150)throw Error("loop");}};
   march(142);
   if(!s.hasKenpachiGroundChainGrant(q,"ground-u")||s.hasKenpachiGroundChainGrant(q,"up-j"))throw Error("J1 grant");
   q=s.stepKenpachiFirstJ(q,{input:{attack:true},chainPack:pack});if(q.frame!==153)throw Error("J2 entry");
   march(155);if(s.readKenpachiChainHitVO(pack,q)?.power!==40||s.readKenpachiFirstJHitVO(first,q))throw Error("J2 VO");
   const hit2=pack.attackArea(q.frame,q.x,q.y,face);
   march(160);if(!s.hasKenpachiGroundChainGrant(q,"up-j-21")||!s.hasKenpachiGroundChainGrant(q,"down-j"))throw Error("J2 grant");
   q=s.stepKenpachiFirstJ(q,{input:{attack:true},chainPack:pack});if(q.frame!==174)throw Error("J3 entry");
   march(179);const hit3=pack.attackArea(q.frame,q.x,q.y,face);
   const vo=s.readKenpachiChainHitVO(pack,q);if(vo.power!==70||vo.hitType!==6||vo.hity!==-6||vo.hurtType!==0||s.readKenpachiChainHitVO({...pack},q))throw Error("J3 VO");
   march(186);if(!s.hasKenpachiGroundChainGrant(q,"dash")||s.hasKenpachiGroundChainGrant(q,"down-j"))throw Error("J3 grant");
   march(193);if(s.hasKenpachiGroundChainGrant(q,"dash")||q.actionState!==40)throw Error("late");
   march(1,{attack:true});out.push({face,hit2,hit3,log,final:q});
  }
  return out;
 });
 for(const {face,log,final,hit2,hit3} of proof){
  assert.deepEqual(log.filter(x=>x[4]).map(x=>x[4]),[138,155,176,178]);assert.equal(log.find(x=>x[0]===154)[3],10*face);assert.equal(log.find(x=>x[0]===177)[3],10*face);assert(hit2.width>80&&hit3.height>68);assert.equal(final.pose,"idle");
 }
 console.log(JSON.stringify(proof.map(({face,log,final})=>({face,cues:log.filter(x=>x[4]).map(x=>x[4]),final:[final.x,final.frame]}))));
}finally{await b.close()}
