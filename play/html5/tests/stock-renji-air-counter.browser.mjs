import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage();await p.goto(new URL("assets/stock-renji-air/manifest.json",url).href);
 const cases=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),m=await import(root+"stock-renji-air.mjs"),{createStockJump}=await import(root+"stock-jump.mjs");
  const firstJ=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ}),groundU=await api.loadOriginalRenjiGroundU({j23}),pack=await api.loadOriginalRenjiAir({groundU});
  const out=[];
  for(const [kind,y0] of [["rise",360],["air-j",360],["air-u",360],["rise",563]]){
   const jump=createStockJump("renji",{x:485,y:y0,facing:1,phase:"rise",frame:55,inAir:true,controllerOnFloor:false,jumpTimes:1,airHitTimes:1});
   const a={...jump,id:"renji",slot:"p2",active:"move",pose:"jump",alive:true,hp:1000,grounded:false,cachedBodyFrame:55,move:{jumpState:jump}};
   let target=a;if(kind!=="rise"){const s=m.enterRenjiAir(pack,a,{attack:kind==="air-j",skill:kind==="air-u"},{animation:true});target={...a,...s,active:"renji-air",renjiAir:s,cachedBodyFrame:s.frame};}
   const h={attacker:"p1",sourceFrame:132,hpAfter:960,hurtVelocity:{x:-3,y:-3},hitVO:{id:"k1",hurtType:0,hurtTime:300}};
   if([m.isRenjiAirCounterTarget({...pack},target),m.isRenjiAirCounterTarget(pack,{...target,grounded:true}),m.isRenjiAirCounterTarget(pack,{...target,cachedBodyFrame:null}),m.isRenjiAirCounterTarget(pack,{...target,hp:40})].some(Boolean))throw Error("counter bypassed source guards");
   let n=m.beginRenjiAirCounter(pack,target,h),rows=[];
   for(let i=0;i<40&&n.renjiCounter;i++){n=m.stepRenjiAirCounter(n,{tick:i+1,animation:i%2===1});rows.push([n.frame,n.y,n.hitGap,n.canBeHit,n.vecX,n.vecY]);}
   out.push({kind,y0,rows,finish:[n.frame,n.grounded,n.canBeHit,n.renjiCounterResume,n.move?.jumpState?.jumpTimes??null,n.renjiAirSpent,n.hp]});
  }for(const x of [pack,groundU,j23,firstJ])x.dispose();return out;
 },new URL("core/",url).href);
 for(const c of cases){assert.equal(c.rows.length,26);assert(c.rows.some(([f,,gap,can])=>f===1039&&gap===0&&can===true));assert(c.rows.some(([f])=>f===1042));
  assert.deepEqual(c.finish,c.y0===563?[1,true,false,true,null,false,960]:[65,false,false,true,c.kind==="rise"?1:0,c.kind!=="rise",960]);
 }
 console.log(JSON.stringify(cases.map(c=>({kind:c.kind,y:c.y0,finish:c.finish}))));
}finally{await browser.close();}
