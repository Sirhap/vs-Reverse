import assert from "node:assert/strict";
export function observeIchigoDownU(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==='duel'){
  if(img.width===310&&img.height===1167&&args.length===8){const m=this.getTransform();draws.push(['su',args[1],Math.sign(m.a),Math.abs(m.a/m.d)]);}
  if(img.width===400&&img.height===350&&args.length===2)draws.push(['shadow',this.globalAlpha]);
  if(img.width===283&&img.height===2547&&this.globalCompositeOperation==='lighter')draws.push(['hit6',args[1]]);
 }return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"22050/1/8261":290,"22050/1/17952":18,"22050/1/9024":29,"22050/1/10944":1,"22050/1/14842":26})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,'__downUDraw',{get:()=>draws.slice()});Object.defineProperty(window,'__downUAudio',{get:()=>audio.slice()});
}
export async function verifyTrainingIchigoDownU({p,cdp,waitFight,born,missing=false,chain=false,extra=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),since=async t=>(await rows()).filter(r=>r.tick>=t);
 const idle=()=>waitFight(r=>!r.p1.j&&r.p1.frame===1&&r.p2.frame===1,'both original stand');
 async function chord(){await p.keyboard.down('s');await p.keyboard.down('u');const e=await waitFight(r=>r.p1.admitted===306,'S+U entry');await p.keyboard.up('u');await p.keyboard.up('s');return e;}
 if(missing){await p.keyboard.down('s');await p.keyboard.down('u');await p.clock.runFor(1300);await p.keyboard.up('s');await p.keyboard.up('u');assert(!(await rows()).some(r=>r.p1.admitted===306));await p.keyboard.down('u');await waitFight(r=>r.p1.admitted===274||r.p1.frame===274||r.p1.frame===275,'ordinary U retained');await p.keyboard.up('u');console.log('S+U missing actor refused; neutral U retained');return;}
 await p.keyboard.down('a');await waitFight(r=>r.p1.x<born.p1.x-36&&r.p1.facing===-1,'far reverse position');await p.keyboard.up('a');await idle();const far=await chord();await idle();let empty=await since(far.last.tick);
 assert(!empty.some(r=>r.contacts.length||r.p1.downUTriggered));assert(empty.some(r=>r.p1.frame===308&&r.p1.vecX===-18));assert(empty.some(r=>r.p1.frame===320));
 await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<125&&r.p1.facing===1&&r.p2.facing===-1,'true checker approach');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
 const pts=await Promise.all(['KeyS','KeyU'].map(async(k,id)=>{const b=await p.locator(`#local-duel-controls [data-key="${k}"]`).boundingBox();assert(b);return {id:id+26,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts});const start=await waitFight(r=>r.p1.admitted===306,'trusted dual touch S+U');await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const trigger=await waitFight(r=>r.p1.downUTriggered,'real authored body checker');assert.equal(trigger.last.p2.hp,1000);assert.equal(trigger.last.p1.vecX,0);
 const hit=await waitFight(r=>r.contacts.some(c=>c.id==='zh2'&&c.hpAfter===920),'80 damage only after trigger');assert.equal(hit.last.p2.actionState,21);
 await waitFight(r=>r.p2.y<530&&r.p2.actionState===21,'original ordinary airborne hurt');await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,'source normal idle and living restore');
 const trace=await since(start.last.tick),contacts=trace.flatMap(r=>r.contacts);assert(!trace.some(r=>r.p2.actionState===22));assert.deepEqual(contacts.map(c=>[c.id,c.sourceFrame,c.hpBefore,c.hpAfter]),[['zh2',321,1000,920]]);
 const proof=await p.evaluate(()=>({draw:__downUDraw,audio:__downUAudio,fx:bvnStockTrainingFightEvidence.downU}));assert(proof.draw.some(x=>x[0]==='shadow'));assert(proof.draw.some(x=>x[0]==='hit6'));assert(proof.draw.some(x=>x[0]==='su'&&x[2]===-1)&&proof.draw.some(x=>x[0]==='su'&&x[2]===1));assert.deepEqual(proof.audio.filter(x=>x!==1),[18,290,18,290,29]);
 console.log(JSON.stringify({trigger:[trigger.last.p1.frame,trigger.last.p1.x,trigger.last.p2.x],contacts:contacts.map(c=>[c.id,c.sourceFrame,c.hpAfter]),audio:proof.audio,fx:proof.fx,draw:proof.draw.length}));
 if(chain){
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,'J2→S+U approach');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('j');const j1=await waitFight(r=>r.p1.admitted===127,'J1');await waitFight(r=>r.p1.admitted===144,'J2');await p.keyboard.up('j');await waitFight(r=>r.p1.frame===151,'before source zhao2 grant');await p.keyboard.down('s');await p.keyboard.down('u');await waitFight(r=>r.p1.admitted===306,'J2 S+U original follow');await p.keyboard.up('s');await p.keyboard.up('u');await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,'follow restore');
  const c=(await since(j1.last.tick)).flatMap(r=>r.contacts);assert.deepEqual(c.map(x=>[x.id,x.sourceFrame,x.hpAfter]),[['k1',131,960],['k2',148,910],['zh2',321,830]]);console.log(JSON.stringify({follow:c.map(x=>[x.id,x.sourceFrame,x.hpAfter])}));
 }
 if(extra){
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,'J3 to S+U source approach');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('j');const j1=await waitFight(r=>r.p1.admitted===127,'J1');await waitFight(r=>r.p1.admitted===144,'J2');await waitFight(r=>r.p1.admitted===164,'J3');await p.keyboard.up('j');await waitFight(r=>r.p1.frame>=172&&r.p1.frame<=174,'F173 grant edge');await p.keyboard.down('s');await p.keyboard.down('u');await waitFight(r=>r.p1.admitted===306,'J3 S+U real grant');await p.keyboard.up('s');await p.keyboard.up('u');await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,'J3 follow restored');
  const c=(await since(j1.last.tick)).flatMap(r=>r.contacts);assert.deepEqual(c.map(x=>[x.id,x.sourceFrame,x.hpAfter]),[['k1',131,960],['k2',148,910],['k3',167,840],['zh2',321,760]]);assert.equal(c.at(-1).hurtVelocity.y,-6);console.log(JSON.stringify({j3follow:c.map(x=>[x.id,x.sourceFrame,x.hpAfter,x.hurtVelocity])}));
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<100&&r.p1.facing===1&&r.p2.facing===-1,'guard position');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('ArrowDown');await waitFight(r=>r.p2.guarding,'source guard');await chord();const guard=await waitFight(r=>r.contacts.some(x=>x.id==='zh2'&&x.kind==='block'),'actual Type6 guard');const g=guard.last.contacts.find(x=>x.id==='zh2');assert.deepEqual([g.hpAfter,g.energyAfter],[996,84]);await p.keyboard.up('ArrowDown');await idle();assert((await p.evaluate(()=>__downUAudio)).includes(26));console.log(JSON.stringify({guard:[g.sourceFrame,g.hpAfter,g.energyAfter]}));
 }

}
