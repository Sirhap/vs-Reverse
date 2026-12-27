import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage();await p.goto(new URL("assets/stock-renji-j23/manifest.json",url).href);
 const data=await p.evaluate(async root=>{
  const imp=n=>import(root+n+".mjs"),api=await imp("original-stock-renji"),D=await imp("stock-renji-air-dash"),J=await imp("stock-renji-first-j"),M=await imp("stock-renji-direction-j"),U=await imp("stock-renji-ground-u"),
   {createLocalStockActor}=await imp("local-duel-actors"),{XIANSHI_STAGE}=await imp("xianshi-stage"),{loadOriginalArcadeCandidateDash}=await imp("original-arcade-candidate-dash");
  const first=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ:first}),direction=await api.loadOriginalRenjiDirectionJ({j23}),u=await api.loadOriginalRenjiGroundU({j23}),dash=await loadOriginalArcadeCandidateDash({id:"renji"}),entry={id:"renji",dash};
  const foe=createLocalStockActor("ichigo",{slot:"p1",x:310,y:570,facing:1}),ctx={stage:XIANSHI_STAGE,mode:40,actionEnabled:true,animation:false,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}},ok={alive:true,grounded:true},found=[];
  for(const face of [-1,1]){
   const a={...createLocalStockActor("renji",{slot:"p2",x:560,y:570,facing:face}),energy:100,energyMax:100,energyCooldown:0},start=b=>D.stepRenjiGroundDash(entry,b,foe,{dash:true},ctx);
   for(const [from,active,field,state,step,lo,hi] of [
    ["j2","candidate-j","candidateJ",J.enterRenjiFirstJ(a,{attack:true},ok),s=>J.stepRenjiFirstJ(s,{animation:true,input:{attack:s.actionLabel==="砍1"},chainPack:j23}),156,162],
    ["up-j","renji-direction-j","renjiDirectionJ",M.enterRenjiDirectionJ(direction,a,{up:true,attack:true},ok),s=>M.stepRenjiDirectionJ(direction,s,{animation:true}),267,273],
    ["up-u","renji-ground-u","renjiGroundU",U.enterRenjiGroundU(u,a,{up:true,skill:true},ok),s=>U.stepRenjiGroundU(u,s,{animation:true}),413,419]]){
    let s=state,seen=[];
    while(s.pose!=="idle"){
     const actor={...a,...s,active,[field]:s},r=start(actor);
     if(r){if(r.renjiDashFrom!==from||r.energy!==80||Math.abs(r.x-actor.x-actor.vecX*.5)>1e-6)throw Error("invalid granted dash");seen.push(s.frame);}
     if(start({...actor,[field]:{...s}}))throw Error("forged grant");
     s=step(s);
    }
    if(seen.join()!==Array.from({length:hi-lo},(_,i)=>lo+i).join())throw Error(from+" "+seen);
    found.push({face,from,seen});
   }
   const walk={...a,pose:"walk",frame:14,vecX:8*face};if(start({...a,actorSymbol:952})||start(walk).x!==560+4*face||start({...walk,frame:28})||start({...walk,vecX:1})||start({...walk,actorSymbol:952}))throw Error("walk admission");
  }
  [dash,u,direction,j23,first].forEach(x=>x.dispose());return found;
 },new URL("core/",url).href);
 assert.equal(data.length,6);console.log(JSON.stringify(data));
}finally{await browser.close();}
