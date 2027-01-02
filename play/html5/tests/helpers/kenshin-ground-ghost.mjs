import assert from "node:assert/strict";
export async function verifyKenshinGroundGhost({p,cdp,read,wait}){
 const S="ArrowDown",W="ArrowUp",L="Numpad3",J="Numpad1",U="Numpad4",K="Numpad2",mode=process.env.BVN_KENSHIN_GROUND_GHOST;
 await p.evaluate(()=>{window.kenshinGroundGhostInput={keys:[],touch:[]};for(const kind of ["keydown","keyup"])window.addEventListener(kind,e=>kenshinGroundGhostInput.keys.push([kind,e.code,e.isTrusted]));document.addEventListener("touchstart",e=>{if(e.isTrusted)for(const t of e.changedTouches){const key=t.target.closest?.('[data-key]')?.dataset.key;if(key)kenshinGroundGhostInput.touch.push(key);}},true);});
 // Record actual signed atlas drawing anchors and exact RGB-offset bitmap
 // identity. World position evidence alone did not catch stale renderX/Y.
 await p.evaluate(()=>{
  const tr=CanvasRenderingContext2D.prototype.translate,draw=CanvasRenderingContext2D.prototype.drawImage,last=new WeakMap(),tint=new WeakMap();window.kenshinGhostDraws=[];
  function classify(image){
   if(tint.has(image))return tint.get(image);
   const c=document.createElement("canvas");c.width=image.width;c.height=image.height;const g=c.getContext("2d",{willReadFrequently:true});draw.call(g,image,0,0);
   const a=g.getImageData(0,0,c.width,c.height).data;let n=0,r=0,b=0;for(let i=0;i<a.length;i+=4)if(a[i+3]===255){n++;if(a[i]===255&&a[i+2]===0)r++;if(a[i+2]===255)b++;}
   const color=n&&r/n>.99?"red":n&&b/n>.99?"blue":"actor";tint.set(image,color);return color;
  }
  CanvasRenderingContext2D.prototype.translate=function(x,y){if(this.canvas.id==="duel")last.set(this,[x,y]);return tr.call(this,x,y);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"&&image.width===326&&image.height===3420){const xy=last.get(this);if(xy)kenshinGhostDraws.push({x:xy[0],y:xy[1],alpha:this.globalAlpha,color:classify(image)});}return draw.apply(this,[image,...args]);};
 });
 const touch=async keys=>{const points=await Promise.all(keys.map(async(key,id)=>{const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(box?.width,key);return {id:id+93,x:box.x+box.width/2,y:box.y+box.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:points.length?"touchStart":"touchEnd",touchPoints:points});};
 const fresh=async()=>(await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p2.energy>=100-1e-8&&w.f.p2.qi===300,"source idle Qi and full stamina",10)).f;
 const pixels=()=>p.evaluate(()=>{const c=document.querySelector("#duel"),d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let black=0,red=0,blue=0;for(let i=0;i<d.length;i+=4){if(d[i+3]===255&&!d[i]&&!d[i+1]&&!d[i+2])black++;if(d[i]>100&&d[i]>d[i+1]+45&&d[i]>d[i+2]+55)red++;if(d[i+2]>100&&d[i+2]>d[i]+50&&d[i+2]>d[i+1]+50)blue++;}return {black,red,blue};});
 async function cast(base,keys,tactile,type,label,qiCost=60,energy=80,dashCost=0){
  const mark=await p.evaluate(()=>({sounds:rooftopObserved.sounds.length,draws:kenshinGhostDraws.length}));
  if(tactile)await touch(keys);else for(const key of keys)await p.keyboard.down(key);
  let entered;
  try {entered=(await wait(w=>w.f.p2.ghostStep?.phase==="active"&&w.f.p2.ghostStep.type===type,"original #618 ground ghost "+label,5)).f;}
  catch(e){const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).slice(0,20).map(r=>[r.tick,r.p2.frame,r.p2.active,r.p2.qi,r.p2.energy,r.p2.ghostStep??null,r.p2.downHeld,r.p2.dashHeld]),base.tick);console.log("ground ghost failure",label,JSON.stringify(trace));throw e;}
  finally{if(tactile)await touch([]);else for(const key of [...keys].reverse())await p.keyboard.up(key);}
  const g=entered.p2.ghostStep;assert.equal(g.sourceSymbol,618);assert(g.fromFloor);assert.equal(g.dashCost,dashCost);assert.equal(entered.p2.qi,base.p2.qi-qiCost);assert.equal(entered.p2.ghostEnergy,Math.max(0,base.p2.energy-energy));assert(entered.p2.ghostCross&&!entered.p2.ghostCanBeHit);
  const witness=(await wait(w=>w.f.p2.ghostStep?.phase==="active"&&w.f.p2.ghostShadow.paintOrder.some(r=>r.source===(type==="ground"?"walk":"ghost")),"actual original tinted afterimage",5)).f,ink=await pixels();
  const end=(await wait(w=>w.f.p2.ghostStep?.phase==="ended"&&!w.f.p2.ghostCross&&w.f.p2.ghostCanBeHit,"owned end and resume",5)).f;
  const rows=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[entered.tick,end.tick]),frames=[...new Set(rows.map(r=>r.p2.frame))],held=rows.every(r=>r.world===entered.world&&r.p1.x===entered.p1.x&&r.p1.frame===entered.p1.frame&&r.p1.hp===entered.p1.hp&&!r.contacts.length);
  const {sounds,draws}=await p.evaluate(m=>({sounds:rooftopObserved.sounds.slice(m.sounds),draws:kenshinGhostDraws.slice(m.draws)}),mark);
  const axis=type==="ground"?"x":"y",expectedTint=type==="ground"?"red":"blue",range=a=>a.length?Math.max(...a.map(q=>q[axis]))-Math.min(...a.map(q=>q[axis])):0;
  const painted=draws.filter(q=>q.color==="actor"&&q.alpha>.99),paintedShadow=draws.filter(q=>q.color===expectedTint&&q.alpha<.99),shadowRange=range(paintedShadow),actorRange=range(painted);
  assert(actorRange>75&&shadowRange>55,label+" actual source actor/shadow atlas must move during exclusive clock");
  console.log("actual #618 floor ghost",JSON.stringify({label,tactile,before:[base.p2.x,base.p2.y,base.p2.qi,base.p2.energy],first:[entered.p2.x,entered.p2.y,entered.p2.frame,entered.p2.actionState,entered.p2.ghostEnergy,g],frames,steps:end.p2.ghostStep.steps,held,end:[end.p2.x,end.p2.y,end.p2.qi,end.p2.energy,end.p2.frame],shadow:witness.p2.ghostShadow.paintOrder,ink,sounds,actualPaint:{actorRange,shadowRange,tint:expectedTint,actorDraws:painted.length,shadowDraws:paintedShadow.length}}));
  assert(held&&end.p2.ghostStep.steps===13&&end.p2.frame===1);assert(ink.black>100000&&(type==="ground"?ink.red>20:ink.blue>20));
  assert(!sounds.includes(15968)&&!sounds.includes(17952),"no #21 walking substitute or interrupted ordinary L sound");
  if(type==="ground"){assert(Math.abs(end.p2.x-entered.p2.x)>85);const from20=frames.indexOf(20);assert(from20>=0&&frames.at(-1)===1&&!frames.slice(from20+1).includes(10));assert(witness.p2.ghostShadow.paintOrder.some(r=>r.source==="walk"));}
  else{assert.equal(entered.p2.frame,48);assert(end.p2.y<entered.p2.y-85);assert(witness.p2.ghostShadow.paintOrder.some(r=>r.source==="ghost"));}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","true resting source floor after ghost",8);
  return end;
 }
 if(mode==="base"||mode==="all"){
  await cast(await fresh(),[S,L],false,"ground","stand S+L");
  await cast(await fresh(),[W,L],true,"up","stand W+L trusted touch",60,100,20);
 }
 if(mode==="cancel"||mode==="all"){
  let a=await fresh();await p.keyboard.down(J);a=(await wait(w=>[156,157].includes(w.f.p2.frame)&&w.f.p2.active==="candidate-j","true old J root",3)).f;await p.keyboard.up(J);
  const j=await cast(a,[S,L],false,"ground","real J cancel");
  assert([156,157].includes(j.p2.ghostStep.fromFrame));
  a=await fresh();await p.keyboard.down(U);a=(await wait(w=>[316,317].includes(w.f.p2.frame)&&w.f.p2.active==="candidate-j","true original U root",3)).f;await p.keyboard.up(U);
  const u=await cast(a,[W,L],true,"up","real U cancel trusted touch");assert([316,317].includes(u.p2.ghostStep.fromFrame));
 }
 if(mode==="roof"||mode==="all"){
  let a=await fresh();if(a.p2.x>120){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x<=120,"walk onto original left platform x",5);await p.keyboard.up("ArrowLeft");await fresh();}
  await p.keyboard.down(K);await wait(w=>w.f.p2.frame===48||w.f.p2.frame===53,"actual original jump toward roof",5);await p.keyboard.up(K);
  a=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y<500&&w.f.p2.y>480,"actual original roof landing",6)).f;
  await cast(a,[S,L],false,"ground","real left roof S+L");
  // Both directional keys can coexist in the original poll. First horizontal,
  // then independently paid upward ghost, without an ordinary L.
  await cast(await fresh(),[W,S,L],true,"up","both directions trusted touch",120,160,0);
 }
 const input=await p.evaluate(()=>kenshinGroundGhostInput);assert(input.keys.some(k=>k[1]===L&&k[2]===true));if(mode!=="roof"||input.touch.length)assert(input.touch.includes(L)&&input.touch.includes(W));
 console.log("trusted ground ghost inputs",JSON.stringify(input));
}
