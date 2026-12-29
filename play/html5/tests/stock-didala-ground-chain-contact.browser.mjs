import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),entry=await R.loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  for(const face of [-1,1]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"didala",{...pos,x:500+(pos.slot==="p1"?27*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})});
   const contacts=[];let release=false;
   for(let i=0;i<360;i++){
    if(w.p2.frame>=182&&w.p2.frame<210)release=true;
    w=D.stepLocalDuel(w,[{}, {attack:i>=18&&!release}],hooks);
    for(const h of w.contacts)contacts.push({id:h.id,attacker:h.attacker,frame:h.sourceFrame,hp:h.hpAfter,qi:[w.p1.qi,w.p2.qi],energy:w.p2.energy,freeze:w.freeze,raw:h.hurtVelocity});
    if(release&&w.p1.active==="move"&&w.p2.active==="move")break;
   }
   out.push({face,contacts,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy]});
  }
  entry.dispose();return out;
 });
 for(const r of result){assert.deepEqual(r.contacts.map(h=>h.id),["k1","k2","k3","k4"]);assert.deepEqual(r.contacts.map(h=>h.hp),[980,960,910,860]);assert.deepEqual(r.contacts.map(h=>h.freeze),[3,3,24,24]);assert.deepEqual(r.contacts.map(h=>h.raw),[{x:4*r.face,y:0},{x:4*r.face,y:0},{x:5*r.face,y:0},{x:3*r.face,y:-13}]);assert.deepEqual(r.final.map(n=>+n.toFixed(4)),[860,1000,11.2,23.8,100]);}
 console.log(JSON.stringify(result));
}finally{await b.close();}
