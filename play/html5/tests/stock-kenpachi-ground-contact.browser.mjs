import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),entry=await R.loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  for(const face of [-1,1])for(const type of ["u","steel","steel-overload","early-counter","counter","up-u"]){
   const steel=type.startsWith("steel"),gap=type==="u"?40:steel?30:35;
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:500+(pos.slot==="p1"?gap*face*(steel?-1:1):0),facing:pos.slot==="p1"?(steel?face:-face):face}),hp:1000,hpMax:1000,qi:0,energy:pos.slot==="p2"&&type==="steel-overload"?10:100,energyOverLoad:pos.slot==="p2"&&type==="steel-overload",energyCooldown:120,fzqi:100})});
   let sent=false,contacts=[],counterFrame=null,energyAfter=null,p2qi=null,gate=false;
   for(let i=0;i<280;i++){
    let p1={},p2={};
    if(i===18){if(type==="u"||steel)p2={skill:true};else if(type==="counter")p2={down:true,skill:true};else if(type==="early-counter")p1={attack:true};else p2={up:true,skill:true};}
    if(type==="early-counter"&&!sent&&w.p1.frame>=129&&w.p1.frame<131){p2={down:true,skill:true};sent=true;}
    if(steel&&!sent&&w.p2.frame===334){p1={attack:true};sent=true;}
    if(type==="counter"&&!sent&&w.p2.frame===374){p1={attack:true};sent=true;gate=true;}
    const before=w;w=D.stepLocalDuel(w,[p1,p2],hooks);
    for(const h of w.contacts){contacts.push({id:h.id,kind:h.kind,attacker:h.attacker,frame:h.sourceFrame,hp:h.hpAfter,qi:[w.p1.qi,w.p2.qi],energy:w.p2.energy,freeze:w.freeze});if(h.kind==="steel")energyAfter=w.p2.energy;if(h.kind==="counter"){counterFrame=w.p2.frame;p2qi=w.p2.qi;}}
    if(contacts.length&&w.p1.active==="move"&&w.p2.active==="move"&&i>80)break;
   }
   out.push({face,type,sent,gate,contacts,counterFrame,energyAfter,p2qi,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy]});
  }entry.dispose();return out;
 });
 console.log(JSON.stringify(result));
 for(const q of result){
  if(q.type==="u"){assert(q.contacts.some(h=>h.id==="zh1"&&h.hp===880));assert(Math.abs(q.contacts.find(h=>h.id==="zh1").qi[1]-25)<1e-8);}
  if(q.type==="steel"){assert(q.contacts.some(h=>h.kind==="steel"&&h.attacker==="p1"&&h.hp===974));assert.equal(q.energyAfter,84);}
  if(q.type==="steel-overload"){assert(q.contacts.some(h=>h.kind==="hit"&&h.attacker==="p1"&&h.hp===960));assert(!q.contacts.some(h=>h.kind==="steel"));}
  if(q.type==="early-counter"){assert(q.contacts.some(h=>h.attacker==="p1"&&h.kind==="hit"&&h.hp===960));assert(!q.contacts.some(h=>h.kind==="counter"));}
  if(q.type==="counter"){const a=q.contacts.find(h=>h.kind==="counter"),z=q.contacts.find(h=>h.id==="zh2");assert(a&&z);assert.equal(a.hp,1000);assert.equal(a.freeze,0);assert.equal(q.counterFrame,407);assert(Math.abs(q.p2qi-8.2)<1e-8);assert.equal(z.hp,800);assert(Math.abs(z.qi[1]-28.2)<1e-8);}
  if(q.type==="up-u"){assert(q.contacts.some(h=>h.id==="zh3"&&h.hp===870));assert(Math.abs(q.contacts.find(h=>h.id==="zh3").qi[1]-20)<1e-8);}
 }
}finally{await b.close()}
