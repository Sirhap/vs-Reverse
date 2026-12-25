import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {isStockRukiaDownJContact} from "../core/stock-rukia-down-j.mjs";
import {isStockRukiaUpJContact} from "../core/stock-rukia-up-j.mjs";
import {readStockRukiaGroundSkillGuard} from "../core/stock-rukia-ground-skill-guard.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {stepStockNarutoPracticeGuard} from "../core/stock-rukia-j1-guard.mjs";
for(const move of ["down","up"])for(const kind of ["front","rear","break"])test("original "+move+" J direction-specific "+kind+" guard with signed first-form contacts and original reaction",()=>{
 let s=create({training:true,allowDownJ:true,allowUpJ:true,allowJ1Guard:true,allowJ1GuardBreak:true});
 const upper=move==="up",rearInitial=kind!=="break"&&(upper?kind==="rear":kind==="front");
 const go=(p1={},rear=rearInitial)=>{const n=step(s,{p1,p2:rear?{down:true,right:true}:{down:true}},{animation:s.tick%2===1});s=n.state;return n.receipt;};
 if(kind==="break"){
  for(let i=0;i<82;i++)go({right:true});go();
  const drain=upper?15:16;
  for(let i=0;i<drain;i++){while(s.p1Mode!=="walk")go();go({attack:true});for(let k=0;k<70;k++){const q=go();if(q.j1GuardContact){assert.equal(q.j1GuardContact.energyAfter,100-6*(i+1));break;}}}
  while(s.p1Mode!=="walk")go();
 }else if(upper){for(let i=0;i<75;i++)go({right:true});for(let i=0;i<12;i++)go();}
 else for(let i=0;i<12;i++)go();
 const rearDuring=kind==="break"?!upper:rearInitial;
 go({[move]:true,attack:true},rearDuring);const hits=[];
 for(let i=0;i<180;i++){const r=go({},rearDuring);if(r.contact)hits.push(r);}
 assert.equal(hits.length,upper?2:1);
 const h=hits[0].contact,expected=kind==="rear"?"hit":kind==="front"?"block":"break";
 assert.deepEqual([h.kind,h.effect.symbolId,h.hpLost,hits[0].p2.mode,hits[0].freeze],
  [expected,kind==="rear"?(upper?690:679):upper?678:663,kind==="rear"?60:kind==="front"?3:9,kind==="rear"?(upper?"up-j-hurt":"down-j-hurt"):kind==="front"?"guard":"hurt",kind==="break"?30:upper?3:24]);
 const c=upper?hits[0].upJContact:hits[0].downJContact,owns=upper?isStockRukiaUpJContact:isStockRukiaDownJContact;
 assert(owns(c));assert(!owns({...c}));assert(!(upper?isStockRukiaDownJContact(c):isStockRukiaUpJContact(c)));
 if(upper){
  assert.equal(hits[1].contact.sourceFrame,310);
  if(kind==="front")assert.deepEqual([hits[1].contact.kind,hits[1].contact.hpLost,hits[1].contact.energyAfter],["block",3,76]);
  else assert.deepEqual([hits[1].contact.kind,hits[1].contact.hpLost,hits[1].p2.mode],["hit",60,"up-j-hurt"]);
 }
});
test("original Type4/5 hurtType0 exact12 stamina threshold, unsigned arithmetic alone is not an original directional hit",()=>{
 const attacker={x:500,y:570,facing:1};
 for(const type of [4,5])for(const energy of [12,11.999]){
  let v=createStockWalk("naruto",{x:540,y:570,facing:-1});
  for(let i=0;i<4;i++)v=stepStockNarutoPracticeGuard(v,{down:true},{animation:true,hp:1000,energy,energyCooldown:24});
  const x=readStockRukiaGroundSkillGuard(attacker,v,{hitVO:{power:60,hitType:type,hurtType:0,hurtTime:400,hitx:9},mode40Pair:()=>false,allowBreak:true});
  assert.deepEqual([x.meta.kind,x.meta.damage,x.meta.energyAfter,x.meta.hitGap,x.meta.holdAnimation,x.meta.guardFx.symbolId],[energy===12?"block":"break",energy===12?3:9,0,4,energy===12?5:42,type===4?678:663]);
  assert(!isStockRukiaDownJContact(x.meta)&&!isStockRukiaUpJContact(x.meta));
  assert.equal(readStockRukiaGroundSkillGuard(attacker,{...v},{hitVO:{power:60,hitType:type,hurtType:0},mode40Pair:()=>false,allowBreak:true}),null);
 }
});
