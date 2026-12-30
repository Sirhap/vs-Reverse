import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const out=await p.evaluate(async()=>{const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),e=await R.loadOriginalArcadeSecondFighter({id:"ikkaku",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  for(const face of [-1,1])for(const route of ["near","far","late"]){const gap=route==="far"?260:28;let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ikkaku",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:100,energyMax:100,fzqi:100})}),frames=[],hits=[],seq=[],cue=[],before=null,late=false;
   for(let i=0;i<250;i++){const a=w.p2,input={};if(i===20)input.attack=true;
    if(route!=="late"&&[161,182].includes(a.frame))input.attack=true;
    if(route==="late"&&!late&&a.frame===165){input.attack=true;late=true;}
    w=D.stepLocalDuel(w,[{},input],h);const n=w.p2;if(n.actionLabel!==before){seq.push([a.frame,n.frame,n.actionLabel]);before=n.actionLabel;}
    if(n.candidateJ?.soundFrame&&w.animation)cue.push([n.frame,n.candidateJ.soundFrame]);frames.push(n.frame);
    for(const z of w.contacts)hits.push([z.id,z.sourceFrame,z.hitType,z.hpAfter,w.p2.qi,w.p1.qi,z.hurtVelocity.x]);
    if(i>100&&n.pose==="idle"&&w.p1.pose==="idle")break;
   }out.push({face,route,seq,hits,cue,final:[w.p1.hp,w.p2.hp,w.p2.qi,w.p1.qi,w.p2.frame],energy:[w.p1.energy,w.p2.energy],frame200:frames.includes(200)});
  }e.dispose();return out;});for(const v of out)console.log(JSON.stringify(v));
 for(const v of out){
  assert.deepEqual(v.energy,[100,100]);
  if(v.route==="near"){
   assert.deepEqual(v.hits.map(x=>[x[1],x[6]]),[[155,2*v.face],[176,6*v.face],[200,6*v.face]]);
assert.deepEqual(v.hits.map(x=>[x[0],x[2],x[3]]),[["k1",1,950],["k2",2,900],["k3",6,820]]);assert(v.frame200);assert(Math.abs(v.final[2]-30.6)<1e-7);assert(Math.abs(v.final[3]-14.4)<1e-7);}if(v.route==="far")assert(!v.hits.length&&v.frame200);if(v.route==="late")assert(!v.frame200&&!v.seq.some(x=>x[2]==="砍2"));}
}finally{await b.close();}
