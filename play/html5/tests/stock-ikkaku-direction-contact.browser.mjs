import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
 const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),
 D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),
 e=await R.loadOriginalArcadeSecondFighter({id:"ikkaku",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
 const moves={WJ:{attack:true,up:true},SJ:{attack:true,down:true},U:{skill:true},SU:{skill:true,down:true},WU:{skill:true,up:true}};
 for(const face of [-1,1])for(const [kind,command] of Object.entries(moves))for(const far of [false,true]){
  const gap=far?360:kind==="WJ"?60:34;
  let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({
   ...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ikkaku",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),
   hp:1000,hpMax:1000,qi:0,energy:100,energyMax:100,fzqi:100})});
  const hit=[],cue=[],seq=[],frames=[];let before;
  for(let i=0;i<400;i++){
   const a=w.p2,input=i===20?command:a.frame===257?{attack:true}:{};
   w=D.stepLocalDuel(w,[{},input],h);
   const n=w.p2;
   if(n.actionLabel!==before){seq.push([a.frame,n.frame,n.actionLabel]);before=n.actionLabel;}
   if(n.ikkakuDirection?.soundFrame&&w.worldRan!==false&&n.ikkakuDirection!==a.ikkakuDirection)cue.push(n.frame);
   if(n.frame!==a.frame)frames.push(n.frame);
   for(const z of w.contacts)hit.push([z.id,z.sourceFrame,z.hitType,z.hpAfter,z.hurtVelocity.x,z.hurtVelocity.y]);
   if(i>40&&n.pose==="idle"&&w.p1.pose==="idle")break;
  }
  out.push({face,kind,far,hit,seq,cue,final:[w.p1.hp,w.p2.hp,w.p2.qi,w.p1.qi,w.p2.energy,w.p1.energy,w.p2.pose,w.p1.pose,w.p2.y],frames});
 }
 const edges=[];
 for(const face of [-1,1])for(const kind of ["roof","steel","overload"]){
  const roof=kind==="roof",platform=S.XIANSHI_STAGE.floors[face===1?0:1];
  const x=roof?(face===1?platform.xTo-12:platform.xFrom+12):500;
  let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>{
   const first=pos.slot==="p1",overloaded=!first&&kind==="overload";
   return {...A.createLocalStockActor(first?"ichigo":"ikkaku",{...pos,x:first?x+face*(roof?320:34):x,y:roof&&!first?platform.y:570,facing:first?-face:face}),
    hp:1000,hpMax:1000,qi:0,energy:overloaded?0:100,energyMax:100,energyOverLoad:overloaded,energyCooldown:overloaded?24:0,fzqi:100};
  }});
  const hits=[],pause=[],land=[],sounds=[];
  for(let i=0;i<230;i++){
   const go=i===0,old=w.p2.ikkakuDirection;
   w=D.stepLocalDuel(w,[go&&!roof?{attack:true}:{},go?(roof?moves.WJ:moves.U):{}],h);
   const q=w.p2.ikkakuDirection;
   if(q!==old&&q){
    if(q.frame===242)pause.push(q.y);
    if(q.floorCue)land.push([q.frame,q.y,q.vecX,q.shadow]);
    if(q.soundFrame)sounds.push(q.soundFrame);
   }
   for(const z of w.contacts)hits.push([z.sourceFrame,z.kind,z.hpAfter,w.p2.energy]);
   if(i>40&&w.p2.pose==="idle"&&w.p1.pose==="idle")break;
  }
  edges.push({kind,face,hits,land,pause,sounds,qi:w.p2.qi});
 }
 e.dispose();return {out,edges};
 });
 for(const v of result.edges)console.log(JSON.stringify(v));
 for(const v of result.edges){
  if(v.kind==="roof"){
   assert(v.pause.length>1&&v.pause.at(-1)>v.pause[0]);
   assert.deepEqual(v.land,[[248,570,0,false]]);assert.deepEqual(v.sounds,[237,250]);assert.equal(v.qi,10);
  }else if(v.kind==="steel"){
   assert.deepEqual(v.hits[0],[131,"steel",974,84]);assert.deepEqual(v.hits[1].slice(0,3),[372,"hit",880]);
  }else assert.deepEqual(v.hits.map(h=>h.slice(0,3)),[[131,"hit",960]]);
 }
 for(const {frames,...row} of result.out)console.log(JSON.stringify(row));
 const expected={WJ:[160,20,250,273],SJ:[135,10,305,309,313,317,321,325,329,333,338],U:[120,10,372],SU:[140,10,420],WU:[200,5,482,486]};
 for(const {kind,far,hit,final,frames} of result.out){
  const [damage,bonus,...contacts]=expected[kind],lost=far?0:damage;
  assert.deepEqual(hit.map(h=>h[1]),far?[]:contacts);
  assert(contacts.every(f=>frames.includes(f)));
  assert.deepEqual(final.slice(0,2),[1000-lost,1000]);
  assert(Math.abs(final[2]-bonus-(far?0:contacts.length*Math.min(15,.17*damage/contacts.length)))<1e-7);
  assert(Math.abs(final[3]-.08*lost)<1e-7);
  assert.deepEqual(final.slice(4),[100,100,"idle","idle",570]);
 }
}finally{await b.close();}
