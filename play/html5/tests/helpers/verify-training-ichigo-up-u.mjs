import assert from "node:assert/strict";
export function observeIchigoUpU(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==='duel'&&args.length===8){const m=this.getTransform();
  if(img.width===160&&img.height===1233)draws.push(['wu',args[1],Math.sign(m.a)]);
  if(img.width===56&&img.height===507&&Math.abs(m.b)>0.3)draws.push(['rotated107',args[1],m.a,m.b,m.c,m.d]);
  if(img.width===756&&img.height===756&&this.globalCompositeOperation==='lighter')draws.push(['type5',args[1]]);
 }return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"22050/1/12750":84,"22050/1/11291":87,"22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22,"22050/1/14842":26})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,'__upUDraw',{get:()=>draws.slice()});Object.defineProperty(window,'__upUAudio',{get:()=>audio.slice()});
}
export async function verifyTrainingIchigoUpU({p,cdp,waitFight,born,missing=false,extra=false,follow=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),since=async t=>(await rows()).filter(r=>r.tick>=t);
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.upUShots?.length??0)===0,'source original stand and projectile drained');
 async function chord(){await p.keyboard.down('w');await p.keyboard.down('u');const e=await waitFight(r=>r.p1.admitted===368,'W+U entry');await p.keyboard.up('u');await p.keyboard.up('w');return e;}
 if(missing){await p.keyboard.down('w');await p.keyboard.down('u');await p.clock.runFor(1300);await p.keyboard.up('w');await p.keyboard.up('u');assert(!(await rows()).some(r=>r.p1.admitted===368||r.upUShots?.length));await p.keyboard.down('u');await waitFight(r=>[274,275].includes(r.p1.frame),'neutral U retained');await p.keyboard.up('u');console.log('W+U missing actor refused; neutral U preserved');return;}
 await p.keyboard.down('a');await waitFight(r=>r.p1.x<born.p1.x-30&&r.p1.facing===-1,'far reverse caster');await p.keyboard.up('a');await idle();
 const far=await chord();await waitFight(r=>r.upUShots?.length,'detached rotated #107');await idle();const empty=await since(far.last.tick);assert(!empty.some(r=>r.contacts.length));
 const flight=empty.flatMap(r=>r.upUShots??[]).filter(s=>s.phase==='flight');assert(flight.length>3);assert.equal(flight[0].vy,-15);assert(flight.some(s=>s.vy<-15));assert(flight.some(s=>s.vx===-15));
 await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,'real neutral contact spacing');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
 const pts=await Promise.all(['KeyW','KeyU'].map(async(k,id)=>{const b=await p.locator(`#local-duel-controls [data-key="${k}"]`).boundingBox();assert(b);return {id:id+30,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts});const start=await waitFight(r=>r.p1.admitted===368,'trusted dual W+U');await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const hit=await waitFight(r=>r.contacts.some(c=>c.id==='zh3'&&c.hpAfter===920),'original rotated projectile contact');assert.equal(hit.last.p2.actionState,22);
 const contacts=(await since(start.last.tick)).flatMap(r=>r.contacts);assert.equal(contacts[0].hurtVelocity.y,-11);
 await waitFight(r=>r.p2.frame===1046,'original fly');await waitFight(r=>r.p2.frame===1070,'original down');await idle();
 const proof=await p.evaluate(()=>({draw:__upUDraw,audio:__upUAudio,fx:bvnStockTrainingFightEvidence.upU}));
 assert(proof.draw.some(x=>x[0]==='rotated107'&&x[2]>0&&x[3]<0&&x[4]<0&&x[5]<0));assert(proof.draw.some(x=>x[0]==='rotated107'&&x[2]<0&&x[3]<0&&x[4]>0&&x[5]<0));assert(proof.draw.some(x=>x[0]==='type5'));
 assert.deepEqual(proof.audio,[84,87,84,87,1,6,16,22]);console.log(JSON.stringify({firstFlight:flight[0],contacts:contacts.map(c=>[c.id,c.sourceFrame,c.hpAfter,c.hurtVelocity]),audio:proof.audio,fx:proof.fx,draw:proof.draw.length}));
 if(extra){
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<38&&r.p1.facing===1&&r.p2.facing===-1,'air target approach');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('Numpad2');await waitFight(r=>r.p2.y<550&&r.p2.actionState===14,'actual target jumps');await p.keyboard.up('Numpad2');const air=await chord();const h=await waitFight(r=>r.contacts.some(c=>c.id==='zh3'&&c.hpAfter===920),'actual airborne angled projectile hit');const c=h.last.contacts.find(c=>c.id==='zh3');assert.equal(c.hurtVelocity.y,-8);await idle();console.log(JSON.stringify({air:[c.sourceFrame,c.hpAfter,c.hurtVelocity]}));
 }
 if(follow){
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,'J3 to W+U approach');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('j');const j1=await waitFight(r=>r.p1.admitted===127,'J1');await waitFight(r=>r.p1.admitted===144,'J2');await waitFight(r=>r.p1.admitted===164,'J3');await p.keyboard.up('j');await waitFight(r=>r.p1.frame>=172&&r.p1.frame<=174,'source F173 grant');await p.keyboard.down('w');await p.keyboard.down('u');await waitFight(r=>r.p1.admitted===368,'J3 actual W+U follow');await p.keyboard.up('u');await p.keyboard.up('w');await idle();
  const c=(await since(j1.last.tick)).flatMap(r=>r.contacts);assert.deepEqual(c.slice(0,3).map(x=>x.id),['k1','k2','k3']);console.log(JSON.stringify({j3follow:c.map(x=>[x.id,x.sourceFrame,x.hpAfter,x.hurtVelocity])}));
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<100&&r.p1.facing===1&&r.p2.facing===-1,'S+U follow approach');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('s');await p.keyboard.down('u');const du=await waitFight(r=>r.p1.admitted===306,'S+U original');await p.keyboard.up('u');await p.keyboard.up('s');await waitFight(r=>r.p1.frame>=327&&r.p1.frame<=329,'source F328 zhao3 grant');await p.keyboard.down('w');await p.keyboard.down('u');await waitFight(r=>r.p1.admitted===368,'original S+U→W+U grant');await p.keyboard.up('u');await p.keyboard.up('w');await idle();
  const d=(await since(du.last.tick)).flatMap(r=>r.contacts);assert.equal(d[0].id,'zh2');console.log(JSON.stringify({downUfollow:d.map(x=>[x.id,x.sourceFrame,x.hpAfter,x.hurtVelocity])}));
  await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<42&&r.p1.facing===1&&r.p2.facing===-1,'guard approach');await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
  await p.keyboard.down('ArrowDown');await waitFight(r=>r.p2.guarding,'original Naruto guard');await chord();const guard=await waitFight(r=>r.contacts.some(x=>x.id==='zh3'&&x.kind==='block'),'actual Type5 guard');const g=guard.last.contacts.find(x=>x.id==='zh3');assert.deepEqual([g.hpAfter,g.energyAfter,g.hitGap,g.holdAnimation],[996,84,8,10]);await p.keyboard.up('ArrowDown');await idle();assert((await p.evaluate(()=>__upUAudio)).includes(26));console.log(JSON.stringify({guard:[g.sourceFrame,g.hpAfter,g.energyAfter]}));
 }

}
