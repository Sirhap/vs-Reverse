import assert from "node:assert/strict";
export function observeIchigoDownJ(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==="duel"&&args.length===8){
  if(img.width===157&&img.height===2340)draws.push(["sj",args[1],Math.sign(this.getTransform().a),this.shadowBlur]);
  else if(this.globalCompositeOperation==="lighter")draws.push([`fx${img.width}/${img.height}`,args[1]]);
 }return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"22050/1/12750":84,"11025/2/9216":172,"22050/1/10944":1,"22050/1/30848":31,"22050/1/14842":26,"11025/1/8064":9,"22050/1/26262":16,"22050/1/15296":22})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__downJDraw",{get:()=>draws.slice()});Object.defineProperty(window,"__downJAudio",{get:()=>audio.slice()});
}
export async function verifyTrainingIchigoDownJ({p,cdp,waitFight,born,missing=false,extra=false,chain=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),since=async t=>(await rows()).filter(r=>r.tick>=t);
 const idle=()=>waitFight(r=>!r.p1.j&&r.p1.frame===1&&r.p2.frame===1,"both original stand");
 async function chord(){await p.keyboard.down("s");await p.keyboard.down("j");const hit=await waitFight(r=>r.p1.admitted===186,"S+J native admission");await p.keyboard.up("j");await p.keyboard.up("s");return hit;}
 if(missing){assert(await p.locator('#local-duel-controls [data-key="KeyS"]').isHidden());await p.keyboard.down('s');await p.keyboard.down('j');await p.clock.runFor(1500);await p.keyboard.up('s');await p.keyboard.up('j');assert(!(await rows()).some(r=>r.p1.admitted===186));await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===127,"ordinary J unaffected");await p.keyboard.up("j");await idle();assert(!(await p.evaluate(()=>__downJDraw)).some(x=>x[0]==="sj"));console.log("missing S+J source: no skill, ordinary J retained");return;}
 assert(await p.locator('#local-duel-controls [data-key="KeyS"]').isVisible());
 // Real far keyboard empty swing and original steel window, not injected positions.
 await p.keyboard.down('a');await waitFight(r=>r.p1.x<born.p1.x-130,"far empty swing");await p.keyboard.up('a');await idle();
 const far=await chord();await idle();const empty=await since(far.last.tick);assert(!empty.some(r=>r.contacts.length));assert(empty.some(r=>r.p1.frame===190&&r.p1.steelBody));assert(empty.some(r=>r.p1.frame===199&&!r.p1.steelBody));assert(empty.some(r=>r.p1.frame===212&&r.p1.actionState===40));
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p1.facing===1&&r.p2.facing===-1&&r.p2.x-r.p1.x<70,"source target approach");await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
 const pts=await Promise.all(['KeyS','KeyJ'].map(async(k,id)=>{const b=await p.locator(`#local-duel-controls [data-key="${k}"]`).boundingBox();assert(b);return {id:id+20,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts});const start=await waitFight(r=>r.p1.admitted===186,"trusted dual touch S+J");await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const hit=await waitFight(r=>r.contacts.some(x=>x.id==='kj1')&&r.p2.hp===920,"80 raw hit");assert.equal(hit.last.contacts[0].hitType,3);assert.equal(hit.last.p2.actionState,22);
 await waitFight(r=>r.p2.frame===1046,"source fly");await waitFight(r=>r.p2.frame===1070,"source down");await waitFight(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p1.frame===1,"normal training living restore");
 const contacts=(await since(start.last.tick)).flatMap(r=>r.contacts);assert.deepEqual(contacts.map(x=>[x.id,x.hpBefore,x.hpAfter]),[['kj1',1000,920]]);
 const media=await p.evaluate(()=>({draw:__downJDraw,audio:__downJAudio,fx:bvnStockTrainingFightEvidence.downJ}));
 assert(media.draw.some(r=>r[0]==='sj'&&r[2]===1));assert(media.draw.some(r=>r[0]==='sj'&&r[2]===-1));assert.deepEqual(media.audio.filter(x=>x===84||x===172),[84,172,84,172]);assert(media.audio.includes(1)&&media.audio.includes(9)&&media.audio.includes(16)&&media.audio.includes(22));assert(media.draw.some(r=>r[0]==='sj'&&r[3]===10));
 if(chain){
   await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<43&&r.p1.facing===1&&r.p2.facing===-1,"J3 follow approach");await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
   await p.keyboard.down('j');const c1=await waitFight(r=>r.p1.admitted===127,"J1 first");await waitFight(r=>r.p1.admitted===144,"J2");await waitFight(r=>r.p1.admitted===164,"J3");
   await waitFight(r=>r.p1.frame>=171&&r.p1.frame<=173,"F173 source grant edge");await p.keyboard.down('s');const c4=await waitFight(r=>r.p1.admitted===186,"J3 -> S+J actual grant");await p.keyboard.up('j');await p.keyboard.up('s');
   await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"follow return");const list=(await since(c1.last.tick)).flatMap(r=>r.contacts);assert.deepEqual(list.slice(0,3).map(x=>x.id),['k1','k2','k3']);
   console.log(JSON.stringify({follow:[127,144,164,186],contacts:list.map(x=>[x.sourceFrame,x.hpAfter]),cue:await p.evaluate(()=>__downJAudio)}));
 }
 if(extra){
   await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<55&&r.p1.facing===1&&r.p2.facing===-1,"guard approach");await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
   await p.keyboard.down('ArrowDown');await waitFight(r=>r.p2.guarding,"original Naruto guard");
   const guardStart=await chord();const blocked=await waitFight(r=>r.contacts.some(x=>x.id==='kj1'&&x.kind==='block'),"heavy guard");
   const c=blocked.last.contacts.find(x=>x.id==='kj1');assert.deepEqual([c.hpAfter,c.energyAfter,c.hitGap,c.holdAnimation],[996,10,8,10]);
   await waitFight(r=>r.p1.frame===1&&r.p2.guarding&&r.p2.energy<90,"low original guard held after first skill");
   await p.keyboard.down('d');await waitFight(r=>r.p2.x-r.p1.x<70&&r.p1.facing===1,"guard break approach");await p.keyboard.up('d');await waitFight(r=>r.p1.frame===1,"recovered caster");
   await chord();const broken=await waitFight(r=>r.contacts.some(x=>x.id==='kj1'&&x.kind==='break'),"real low-energy break");
   const bc=broken.last.contacts.find(x=>x.kind==='break');assert.deepEqual([bc.hpBefore-bc.hpAfter,bc.energyAfter,bc.hitGap,bc.holdAnimation],[12,0,10,42]);
   await p.keyboard.up('ArrowDown');await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"guard break recovery");
   await p.keyboard.down('d');await p.keyboard.down('ArrowLeft');await waitFight(r=>r.p2.x-r.p1.x<31&&r.p1.facing===1&&r.p2.facing===-1,"steel contact spacing");await p.keyboard.up('d');await p.keyboard.up('ArrowLeft');await idle();
   const steelStart=await chord();await waitFight(r=>r.p1.frame>=187&&r.p1.frame<=188,"presteel F187");await p.keyboard.down('Numpad1');const steel=await waitFight(r=>r.contacts.some(x=>x.attacker==='p2'&&x.kind==='steel'),"original steel counter");await p.keyboard.up('Numpad1');
   const counter=steel.last.contacts.find(x=>x.kind==='steel');assert.deepEqual([counter.hpAfter,counter.energyAfter],[987,92]);assert(steel.last.p1.steelBody&&steel.last.p1.active==='ichigo-down-j');
   await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000&&r.p2.frame===1&&r.p2.hp===1000,"steel & source action return");
   console.log(JSON.stringify({guard:[c.sourceFrame,c.hpAfter,c.energyAfter],guardBreak:[bc.sourceFrame,bc.hpBefore,bc.hpAfter,bc.energyAfter],steel:[counter.sourceFrame,counter.hpAfter,counter.energyAfter],sound:await p.evaluate(()=>__downJAudio)}));
 }
 console.log(JSON.stringify({contacts:contacts.map(x=>[x.sourceFrame,x.hpAfter]),audio:media.audio,fx:media.fx,draw:media.draw.length}));
}
