import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("core/",url).href);
 const proof=await p.evaluate(async root=>{
  const a=await import(root+"original-stock-renji.mjs"),r=await import(root+"stock-renji-upper-bisha.mjs");
  const firstJ=await a.loadOriginalRenjiFirstJ(),j23=await a.loadOriginalRenjiJ23({firstJ}),dPack=await a.loadOriginalRenjiDirectionJ({j23}),uPack=await a.loadOriginalRenjiDownU({j23}),ground=await a.loadOriginalRenjiGroundBisha(),pack=await a.loadOriginalRenjiUpperBisha({groundBisha:ground});
  const j=await import(root+"stock-renji-direction-j.mjs"),u=await import(root+"stock-renji-down-u.mjs");
  const actor={id:"renji",actorSymbol:696,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",frame:1,x:500,y:570,facing:-1,vecX:0,vecY:0,qi:300};
  const start=(a=actor,input={super:true,up:true},q=pack)=>r.enterRenjiUpperBisha(q,a,input);
  const deny=[start({...actor,qi:99.999}),start({...actor,inAir:true}),start({...actor,grounded:false}),start({...actor,alive:false}),start(actor,{super:true}),start(actor,{super:true,up:true,down:true}),start(actor,{super:false,up:true}),start(actor,{super:true,up:true},{}),start({...actor,active:"renji-down-u",renjiDownU:{frame:355}})];
  let state=start(),bank=[],events=[],active=[],birth=[],shotTrace=[],prev=actor;
  for(let w=1;state.phase!=="idle";w++){
   const old=state;state=r.stepRenjiUpperBisha(pack,state,{worldRan:!state.casterOnly,animation:w%2===0});
   if(state.cutInStart||state.cutInEnd||state.cueFrame||state.spawn||state.shine)events.push([w,state.frame,state.cutInStart,state.cutInEnd,state.cueFrame,state.spawn,state.shine]);
   const target={id:"ichigo",alive:true,x:200+w/2,y:450+w/10},a={...actor,...state,renjiBisha:state};
   bank=r.stepRenjiUpperBishaAttackers(pack,{...prev,renjiUpperBishaShots:bank},a,target,{worldRan:!old.casterOnly,animation:w%2===0,outerTick:w});prev=a;
   for(const shot of bank){if(w%2===0){if(shot.frame===2||shot.frame===3)shotTrace.push([w,shot.frame,shot.x,shot.y,shot.renderX,shot.renderY]);const d=pack.detachedAttackArea(shot.frame,shot.x,shot.y,shot.facing);
    const h=d&&r.sampleRenjiUpperBishaAttacker(pack,shot,target,{x:d.x,y:d.y,width:10,height:10},{animation:true});if(h)active.push([shot.frame,h.hitVO.id,h.hitVO.power]);}
    if(w%2===0)birth.push([shot.frame,r.readRenjiUpperBladeTicks(shot,w)]);}
  }
  let dir=j.enterRenjiDirectionJ(dPack,actor,{attack:true,up:true},{alive:true,grounded:true});while(dir.frame!==267)dir=j.stepRenjiDirectionJ(dPack,dir,{animation:true});
  const dirGrant=start({...actor,...dir,active:"renji-direction-j",renjiDirectionJ:dir});
  let down=u.enterRenjiDownU(uPack,actor,{down:true,skill:true},{alive:true,grounded:true});while(down.frame!==355)down=u.stepRenjiDownU(uPack,down,{animation:true});
  const downGrant=start({...actor,...down,active:"renji-down-u",renjiDownU:down});
  return {start:start(),deny:deny.every(x=>x===null),events,active,birth,shotTrace,dirGrant,downGrant,last:bank.length,end:state};
 },root);
 assert(proof.deny);assert.deepEqual(proof.events.map(r=>[r[0],r[1]]),[[8,607],[20,613],[66,636],[68,637],[70,638]]);
 assert.deepEqual(proof.active,[...[5,6,9,10,13,14,17,18,21,22,25,26].map(f=>[f,"sbs1",30]),[38,"sbs",100],[39,"sbs",100]]);
 assert.deepEqual(proof.shotTrace[0],[68,2,234,426.8,499.5,525.75]);assert.deepEqual(proof.birth.find(r=>r[0]===5)[1],{9:0,11:6});
 assert.equal(proof.start.qiDelta,-100);assert.equal(proof.dirGrant.from,"up-j");assert.equal(proof.downGrant.from,"down-u");assert.equal(proof.last,0);assert.equal(proof.end.frame,1);
 console.log(JSON.stringify(proof));
}finally{await browser.close();}
