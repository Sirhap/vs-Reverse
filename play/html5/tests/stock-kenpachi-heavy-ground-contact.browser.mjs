import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),entry=await R.loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  for(const face of [-1,1])for(const type of ["u","steel","steel-overload"]){
   const steel=type.startsWith("steel"),gap=type==="u"?40:steel?30:35;
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:500+(pos.slot==="p1"?gap*face*(steel?-1:1):0),facing:pos.slot==="p1"?(steel?face:-face):face}),hp:1000,hpMax:1000,qi:0,energy:pos.slot==="p2"&&type==="steel-overload"?10:100,energyOverLoad:pos.slot==="p2"&&type==="steel-overload",energyCooldown:120,fzqi:100})});
   let sent=false,contacts=[],energyAfter=null;
   for(let i=0;i<280;i++){
    let p1={},p2={};
    if(i===18)p2={skill:true};
    if(steel&&!sent&&w.p2.frame===334){p1={attack:true};sent=true;}
    const before=w;w=D.stepLocalDuel(w,[p1,p2],hooks);
    for(const h of w.contacts){contacts.push({id:h.id,kind:h.kind,attacker:h.attacker,frame:h.sourceFrame,hp:h.hpAfter,qi:[w.p1.qi,w.p2.qi],energy:w.p2.energy,freeze:w.freeze});if(h.kind==="steel")energyAfter=w.p2.energy;}
    if(contacts.length&&w.p1.active==="move"&&w.p2.active==="move"&&i>80)break;
   }
   out.push({face,type,sent,contacts,energyAfter,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy]});
  }entry.dispose();return out;
 });
 console.log(JSON.stringify(result));
 for(const q of result){
  if(q.type==="u"){assert(q.contacts.some(h=>h.id==="zh1"&&h.hp===880));assert(Math.abs(q.contacts.find(h=>h.id==="zh1").qi[1]-25)<1e-8);}
  if(q.type==="steel"){assert(q.contacts.some(h=>h.kind==="steel"&&h.attacker==="p1"&&h.hp===974));assert.equal(q.energyAfter,84);}
  if(q.type==="steel-overload"){assert(q.contacts.some(h=>h.kind==="hit"&&h.attacker==="p1"&&h.hp===960));assert(!q.contacts.some(h=>h.kind==="steel"));}

 }
}finally{await b.close()}
