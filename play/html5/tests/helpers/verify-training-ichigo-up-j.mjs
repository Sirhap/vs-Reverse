import assert from "node:assert/strict";
export function observeIchigoUpJ(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==="duel"&&args.length===8){
  if(img.width===146&&img.height===2892){const m=this.getTransform();draws.push(["wj",args[1],Math.sign(m.a),Math.abs(m.a/m.d)]);}
  else if(img.width===59&&img.height===185&&this.globalCompositeOperation==='lighter')draws.push(['type4',args[1]]);
  else if(img.width===90&&img.height===594&&this.globalCompositeOperation==='lighter')draws.push(['guard4',args[1]]);
 }return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"22050/1/31744":221,"22050/1/23040":230,"22050/1/7423":27,"22050/1/16128":3,"22050/1/13824":14})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__upJDraw",{get:()=>draws.slice()});Object.defineProperty(window,"__upJAudio",{get:()=>audio.slice()});
}
export async function verifyTrainingIchigoUpJ({p,cdp,waitFight,born,missing=false,chain=false,guard=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),since=async t=>(await rows()).filter(r=>r.tick>=t);
 const idle=()=>waitFight(r=>!r.p1.j&&r.p1.frame===1&&r.p2.frame===1,"both original stand");
 async function chord(){await p.keyboard.down('w');await p.keyboard.down('j');const hit=await waitFight(r=>r.p1.admitted===238,"W+J original admission");await p.keyboard.up('j');await p.keyboard.up('w');return hit;}
 if(missing){assert(await p.locator('#local-duel-controls [data-key="KeyW"]').isHidden());await p.keyboard.down('w');await p.keyboard.down('j');await p.clock.runFor(1500);await p.keyboard.up('w');await p.keyboard.up('j');assert(!(await rows()).some(r=>r.p1.admitted===238));await p.keyboard.down('j');await waitFight(r=>r.p1.admitted===127,"ordinary J retained");await p.keyboard.up('j');await idle();console.log('W+J missing source refused; J retained');return;}
 assert(await p.locator('#local-duel-controls [data-key="KeyW"]').isVisible());
 await p.keyboard.down('a');await waitFight(r=>r.p1.x<born.p1.x-130,"far reverse empty swing");await p.keyboard.up('a');await idle();const far=await chord();await idle();assert(!(await since(far.last.tick)).some(r=>r.contacts.length));
 await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,"true source body spacing");await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
 const pts=await Promise.all(['KeyW','KeyJ'].map(async(k,id)=>{const b=await p.locator(`#local-duel-controls [data-key="${k}"]`).boundingBox();assert(b);return {id:id+24,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts});const start=await waitFight(r=>r.p1.admitted===238,"trusted dual touch W+J");await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const hit=await waitFight(r=>r.contacts.some(c=>c.id==='kj2'),"second original marker launch");assert.equal(hit.last.p2.actionState,21);
 await waitFight(r=>r.p2.y<520&&r.p2.actionState===21,"actual ordinary airborne hurt");await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p2.y===570&&r.p1.frame===1,"living training restored");
 const trace=await since(start.last.tick),contacts=trace.flatMap(r=>r.contacts);assert(!trace.some(r=>r.p2.actionState===22));
 const proof=await p.evaluate(()=>({draw:__upJDraw,audio:__upJAudio,fx:bvnStockTrainingFightEvidence.upJ}));
 console.log(JSON.stringify({contacts:contacts.map(c=>[c.id,c.sourceFrame,c.hpBefore,c.hpAfter]),audio:proof.audio,fx:proof.fx,draw:proof.draw.length}));
 assert.deepEqual(contacts.map(c=>[c.id,c.sourceFrame,c.hpBefore,c.hpAfter]),[["kj21",243,1000,980],["kj21",247,980,960],["kj2",251,960,900]]);assert(proof.draw.some(r=>r[0]==='type4'));assert(proof.draw.some(r=>r[0]==='wj'&&r[2]===-1)&&proof.draw.some(r=>r[0]==='wj'&&r[2]===1&&r[3]>2));
 assert.deepEqual(proof.audio,[221,230,221,27,230,27,3]);
 if(chain){
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,"J2 chain approach");await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('j');const j1=await waitFight(r=>r.p1.admitted===127,"first genuine J");await waitFight(r=>r.p1.admitted===144,"second genuine J");await waitFight(r=>r.p1.frame===151,"before F152 source grant");await p.keyboard.down('w');await waitFight(r=>r.p1.admitted===238,"actual J2 to W+J grant");await p.keyboard.up('j');await p.keyboard.up('w');await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"follow restore");
  const c=(await since(j1.last.tick)).flatMap(r=>r.contacts);assert.deepEqual(c.map(x=>[x.id,x.sourceFrame,x.hpAfter]),[['k1',131,960],['k2',148,910],['kj21',243,890],['kj21',247,870],['kj2',251,810]]);console.log(JSON.stringify({follow:c.map(x=>[x.id,x.sourceFrame,x.hpAfter])}));
 }
 if(guard){
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,"guard approach");await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('ArrowDown');await waitFight(r=>r.p2.guarding,"original Naruto guard active");const start=await chord();await waitFight(r=>r.p1.frame===1&&r.p2.guarding,"source guard skill tail");await p.keyboard.up('ArrowDown');await idle();
  const g=(await since(start.last.tick)).flatMap(r=>r.contacts);assert.deepEqual(g.map(x=>[x.id,x.sourceFrame,x.kind,x.hpAfter,x.energyAfter]),[['kj21',243,'block',999,96],['kj21',247,'block',998,92],['kj2',251,'block',995,80]]);
  const proof=await p.evaluate(()=>({draw:__upJDraw,audio:__upJAudio}));assert(proof.draw.some(x=>x[0]==='guard4'));assert(proof.audio.filter(x=>x===14).length===3);console.log(JSON.stringify({guard:g.map(x=>[x.id,x.hpAfter,x.energyAfter]),audio:proof.audio}));
 }

}
