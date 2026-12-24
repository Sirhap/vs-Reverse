import assert from "node:assert/strict";
export function recordShikaiSteelIncoming(){
 const draws={spark:0,tint:0},sounds=[],tints=[],painted=new WeakSet();
 const get=OffscreenCanvasRenderingContext2D.prototype.getImageData,put=OffscreenCanvasRenderingContext2D.prototype.putImageData,draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start,original=new WeakMap();
 OffscreenCanvasRenderingContext2D.prototype.getImageData=function(...a){const r=Reflect.apply(get,this,a);original.set(this.canvas,new Uint8ClampedArray(r.data));return r;};
 OffscreenCanvasRenderingContext2D.prototype.putImageData=function(p,...a){
   const old=original.get(this.canvas),d=p.data;
   if(old&&old.length===d.length){
     let white=0,yellow=0,changed=0;
     for(let i=0;i<d.length;i+=4)if(old[i+3]&&old[i+3]===d[i+3]&&d[i]===Math.min(255,old[i]+150)&&d[i+1]===Math.min(255,old[i+1]+150)){
       if(old[i]!==d[i]||old[i+1]!==d[i+1])changed++;
       if(d[i+2]===Math.min(255,old[i+2]+150))white++;
       if(d[i+2]===old[i+2])yellow++;
     }
     if(changed>5&&(white>5||yellow>5)){tints.push({white,yellow,changed});painted.add(this.canvas);}
   }return Reflect.apply(put,this,[p,...a]);
 };
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){if(im.width===59&&im.height===184)draws.spark++;if(painted.has(im))draws.tint++;}return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiSteelIncoming={draws,sounds,tints};
}
export async function verifyShikaiSteelIncoming({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=4)=>until(fn,label,{step,n:1700}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function press(dir,on){
  if(cdp){const b=await Promise.all([dir==="w"?"KeyW":"KeyS","KeyI"].map(key=>p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox()));assert(b.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?b.map((q,i)=>({x:q.x+q.width/2,y:q.y+q.height/2,id:i+1})):[]});}
  else if(on){await down(dir);await down("i");}else{await up("i");await up(dir);}
 }
 async function engage(dir,frame,superSteel){
  await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===300&&w.g.r.p1.hp===1000,"reset normal selected shikai");
  if(Math.abs((await rows()).at(-1).p2.x-(await rows()).at(-1).p1.x)>30){
    await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<=30,"actual receiver in ordinary punch range");await up("d");
  }
  await wait(w=>idle(w),"both idle in punch range");const from=(await rows()).at(-1).world,nativeBefore=await p.evaluate(()=>__shikaiSteelIncoming);
  await press(dir,true);await wait(w=>w.g.r.p1Mode==="shikai-"+(superSteel?"upper":"super")+"-bisha","cast original steel action");await press(dir,false);
  const warm=await wait(w=>w.g.r.p1.frame>=frame&&w.g.r.p1.steel&&w.g.r.p1.bodyWarm&&!w.g.r.p1.casterOnly,"original receiver steel active",2);
  assert(warm.g.r.p1.frame<=frame+1);
  await p.keyboard.down("Numpad1");await wait(w=>w.g.r.held.p2J&&w.g.r.p2Mode==="j1","real opposing Naruto J1",2);await p.keyboard.up("Numpad1");
  const struck=await wait(w=>w.g.r.shikaiSteelContact?.kind==="steel","actual fist intersects signed #952 steel body",2);
  const h=struck.g.r.shikaiSteelContact;
  assert.equal(h.superSteel,superSteel);assert.equal(h.hpBefore,1000);assert.equal(h.hpAfter,superSteel?994:987);
  assert.equal(h.energyBefore-h.energyAfter,superSteel?4:8);assert.equal(h.effect.symbolId,662);assert.equal(h.effect.soundId,31);
  assert.equal(struck.g.r.freeze,24);assert.equal(struck.g.r.p1.hitGap,4);assert.equal(struck.g.r.steelTint,superSteel?"super-steel":"steel");assert(!struck.g.r.p1.allowBeHit);
  assert.equal(struck.g.r.p1.vec2X,superSteel?0:h.hurtVelocity.x);if(!superSteel)assert.equal(struck.g.r.p1.damping2X,.6);
  await wait(w=>!w.g.r.freeze&&w.g.r.steelTint===null,"original freeze ends and source color restored",4);
  await wait(w=>idle(w),"original special finishes and both seats recover",20);
  const r=(await rows()).filter(w=>w.world>=from),native=await p.evaluate(()=>__shikaiSteelIncoming),samples=native.sounds.slice(nativeBefore.sounds.length),tints=native.tints.slice(nativeBefore.tints.length);
  console.log(JSON.stringify({superSteel,ready:[warm.g.r.p1.frame,warm.g.r.p1.x,warm.g.r.p2.x],hit:[h.sourceFrame,h.victimFrame,h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter],native:{draws:native.draws,tints,samples},tintFrames:r.filter(w=>w.steelTint).length,shines:struck.g.r.steelShines,gap:r.filter(w=>w.world>=struck.g.r.world&&w.p1.steel).map(w=>w.p1.hitGap).filter((v,i,a)=>i===0||v!==a[i-1])}));
  assert.equal(r.filter(w=>w.shikaiSteelContact).length,1);assert(r.some(w=>w.p1.steel&&w.p1.hitGap===0&&w.p1.allowBeHit&&w.world>struck.g.r.world));
  assert(r.some(w=>w.shikaiSteelFx?.source===662)&&native.draws.spark>nativeBefore.draws.spark&&native.draws.tint>nativeBefore.draws.tint);
  assert(tints.some(t=>t[superSteel?"yellow":"white"]>5));assert.equal(samples.filter(n=>n===30848).length,1);assert(samples.indexOf(8064)>=0&&samples.indexOf(8064)<samples.indexOf(30848));
  assert(struck.g.r.steelShines.some(s=>s.color==="#ffffff"&&s.alpha===.2));if(superSteel)assert(struck.g.r.steelShines.some(s=>s.color==="#ffff00"&&s.alpha===.3));
 }
 await engage("w",731,true);
 await engage("s",869,false);
}
