import assert from "node:assert/strict";
import {createRequire} from "node:module";
const chromium=createRequire(import.meta.url)("playwright").chromium,url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const p=await browser.newPage();await p.goto(new URL("assets/stock-renji-dash/manifest.json",url).href);
 const result=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-renji.mjs"),m=await import(root+"stock-renji-air-dash.mjs"),{createStockJump}=await import(root+"stock-jump.mjs"),{XIANSHI_STAGE}=await import(root+"xianshi-stage.mjs"),
   {loadOriginalArcadeCandidateDash}=await import(root+"original-arcade-candidate-dash.mjs"),{loadOriginalAirDashClip}=await import(root+"stock-ground-dash-fx.mjs"),{createLocalStockActor}=await import(root+"local-duel-actors.mjs");
  const firstJ=await api.loadOriginalRenjiFirstJ(),j23=await api.loadOriginalRenjiJ23({firstJ}),groundU=await api.loadOriginalRenjiGroundU({j23}),renjiAir=await api.loadOriginalRenjiAir({groundU});
  const [dash,renjiAirDashClip]=await Promise.all([loadOriginalArcadeCandidateDash({id:"renji"}),loadOriginalAirDashClip()]),entry={id:"renji",renjiAir,dash,renjiAirDashClip};
  const seed=facing=>{const a=createLocalStockActor("renji",{slot:"p2",x:500,y:385,facing});const jump=createStockJump("renji",{...a,phase:"rise",frame:55,inAir:true,controllerOnFloor:false,horizontalAirGrant:true,jumpTimes:1,vecY:-7});return {...a,active:"move",pose:"jump",frame:55,grounded:false,inAir:true,move:{...a.move,jumpState:jump},energy:100,energyMax:100,energyCooldown:0};};
  const c={camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},stage:XIANSHI_STAGE,mode:40,animation:false,actionEnabled:true,tick:1},input={dash:true},runs=[];
  for(const face of [-1,1]){
   let a=seed(face),events=[],rows=[];
   for(let i=0;i<41;i++){a=m.stepRenjiAirDash(entry,a,{},i?{}:{...input,right:face===-1,left:face===1},{...c,animation:i%2===1,tick:i+1});
    if(!a)break;rows.push([a.frame,a.x,a.y,a.vecX,a.actionState,a.energy,a.move.jumpState.jumpTimes]);events.push(...a.renjiDashReceipt.events.map(e=>[e.type,e.frame]));}
   runs.push({face,events,rows});
  }
  const floor=(id,slot,x)=>({...createLocalStockActor(id,{slot,x,y:570,facing:1}),energy:100,energyMax:100,energyCooldown:0}),foe=floor("ichigo","p1",300),owner=floor("renji","p2",520);
  let dashGround=m.stepRenjiGroundDash(entry,owner,foe,{dash:true,left:true},c);const groundEvents=[],groundRows=[];
  for(let i=1;dashGround&&i<40;i++){
   groundRows.push([dashGround.frame,dashGround.x,dashGround.y,dashGround.energy,dashGround.vecX,dashGround.canBeHit]);
   groundEvents.push(...dashGround.renjiDashReceipt.events.map(e=>[e.type,e.frame]));if(dashGround.active!=="dash")break;
   dashGround=m.stepRenjiGroundDash(entry,dashGround,foe,{}, {...c,animation:i%2===1,tick:i+1});
  }
  const signed=m.stepRenjiGroundDash(entry,owner,foe,{dash:true},c),groundReject=[
    m.stepRenjiGroundDash({...entry,dash:{}},owner,foe,input,c),m.stepRenjiGroundDash(entry,owner,foe,input,{...c,stage:{...XIANSHI_STAGE}}),
    m.stepRenjiGroundDash(entry,owner,foe,input,{...c,mode:12}),m.stepRenjiGroundDash(entry,{...owner,energy:19,energyOverLoad:true},foe,input,c),
    m.stepRenjiGroundDash(entry,seed(1),foe,input,c),m.stepRenjiAirDash(entry,signed,foe,input,c),
    m.stepRenjiGroundDash(entry,{...signed,renjiDashReceipt:{...signed.renjiDashReceipt}},foe,{},c)];
  const a=seed(1),opts={...a,move:{...a.move,jumpState:{...a.move.jumpState,jumpTimes:0}}};
  const reject=[m.stepRenjiAirDash({...entry,dash:{}},a,{},input,c),m.stepRenjiAirDash({...entry,renjiAirDashClip:{}},a,{},input,c),m.stepRenjiAirDash(entry,opts,{},input,c),
    m.stepRenjiAirDash(entry,{...a,energy:29,energyOverLoad:true},{},input,c),m.stepRenjiAirDash(entry,a,{},input,{...c,mode:12}),m.stepRenjiAirDash(entry,a,{},input,{...c,stage:{...XIANSHI_STAGE}})];
  const overdraft=m.stepRenjiAirDash(entry,{...a,energy:29,energyOverLoad:false},{},input,c);const exact=m.stepRenjiAirDash(entry,{...a,energy:30,energyOverLoad:false},{},input,c);const data={runs,groundRows,groundEvents,groundReject,reject,overdraft:[overdraft.energy,overdraft.energyOverLoad],exact:[exact.energy,exact.energyOverLoad]};
  for(const x of [renjiAirDashClip,dash,renjiAir,groundU,j23,firstJ])x.dispose();return data;
 },new URL("core/",url).href);
 assert.deepEqual(result.groundEvents,[["dash-enter",31],["dash-launch",32],["dash-stop",43],["dash-idle",46]]);
 assert(result.groundReject.every(x=>x===null));assert(result.groundRows.every(r=>r[2]===570));
 const g=result.groundRows;assert.equal(g[0][3],80);assert(g.some(([f,,,,vx,hit])=>f===32&&vx===-18.4&&!hit));assert(g.some(([f,,,,,hit])=>f===43&&hit));assert.equal(g.at(-1)[0],1);assert(Math.abs(g.at(-1)[1]-g[0][1]+216.2)<1e-6);
 assert(result.reject.every(x=>x===null));assert.deepEqual(result.overdraft,[0,true]);assert.deepEqual(result.exact,[0,false]);for(const {face,events,rows} of result.runs){
  assert.deepEqual(events,[["dash-enter",31],["dash-launch",32],["dash-stop",43],["dash-idle",46]]);
  assert.equal(rows[0][0],31);assert.equal(rows[0][5],70);assert.equal(rows[0][6],0);assert(rows.some(([f,,,vx])=>f===32&&vx===face*18.4));
  assert.equal(rows.at(-1)[0],65);assert.equal(rows.at(-1)[6],0);assert(rows.every(r=>r[2]===rows[0][2]));assert(Math.abs(rows.at(-1)[1]-rows[0][1]-face*18.4*11.75)<1e-6);
 }console.log(JSON.stringify(result.runs.map(({face,rows,events})=>({face,dx:rows.at(-1)[1]-rows[0][1],y:rows[0][2],events}))));
}finally{await browser.close();}
