import assert from "node:assert/strict";
export async function verifyShikaiOverload({p,c,until,down,up,touchCombat,yellow}){
 const wait=(fn,label,step=6)=>until(fn,label,{step,n:1200}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function press(keys,on){
  if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));
   await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k);}else{for(const k of [...keys].reverse())await up(k);}
 }
 await wait(idle,"actual independent host");await press(["a"],true);await wait(w=>w.g.r.p1.x<=350,"original six-dash approach");await press(["a"],false);await wait(idle,"approach stopped");
 const stamp=(await rows()).at(-1).world;
 for(let i=0;i<6;i++){
  const keys=[i%2?"a":"d","l"];await press(keys,true);
  await wait(w=>w.g.r.p1Mode==="shikai-dash"&&w.g.r.p1.frame===34,"actual F34 dash "+i,3);await press(keys,false);
  if(i!==5)await wait(idle,"dash returned");
 }
 const dir=yellow?"w":"s";await press([dir,"i"],true);
 await wait(w=>w.g.r.p1Mode==="shikai-"+(yellow?"upper":"super")+"-bisha","live F34 cancel",2);await press([dir,"i"],false);
 if(yellow)await wait(w=>w.g.r.p1.steel&&w.g.r.p1.bodyWarm&&!w.g.r.p1.casterOnly,"yellow steel",2);
 const before=await p.evaluate(()=>__shikaiSteelIncoming);
 await p.keyboard.down("Numpad1");await wait(w=>w.g.r.p2Mode==="j1","actual opposing punch",2);await p.keyboard.up("Numpad1");
 const got=(await wait(w=>!!w.g.r.shikaiSteelContact,"actual overload contact",3)).g.r,h=got.shikaiSteelContact;
 assert.deepEqual([h.kind,h.sourceFrame,h.hpBefore,h.hpAfter,h.effect.symbolId,h.effect.soundId,got.freeze],yellow?["steel",132,1000,994,662,31,24]:["steel-break",132,1000,980,662,3,3]);
 await wait(idle,"real source recovery",14);
 const r=(await rows()).filter(w=>w.world>stamp),events=r.flatMap(w=>w.events),pays=events.filter(e=>e.type==="shikai-dash-enter");
 assert.deepEqual(pays.map(e=>[e.energyAfter,e.energyOverLoad]),[[80,false],[60,false],[40,false],[20,false],[0,false],[0,true]]);
 const nat=await p.evaluate(()=>__shikaiSteelIncoming),samples=nat.sounds.slice(before.sounds.length);
 assert.equal(r.filter(w=>w.shikaiSteelContact).length,1);assert(nat.draws.spark>before.draws.spark);
 if(yellow){assert(h.superSteel&&h.energyBefore-h.energyAfter===4&&got.steelTint==="super-steel"&&samples.includes(30848));assert(r.some(w=>w.shikaiSteelFx?.source===662));}
 else{
  assert(h.victimFrame===869&&got.p1.frame===950&&got.steelTint===null&&Math.abs(got.p1.energy-28.8)<1e-6);
  assert(r.some(w=>w.p1.casterOnly&&w.p2.frame===131)&&r.filter(w=>w.p1.casterOnly).every(w=>w.p2.frame===131));assert(!samples.includes(30848)&&samples.includes(16128));
 }
 console.log(JSON.stringify({yellow,overloadOrigin:pays.map(p=>p.energyAfter),contact:[h.sourceFrame,h.victimFrame,h.hpAfter,got.p1.energy,got.p1.frame],freeze:got.freeze,samples}));
}
