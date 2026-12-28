import assert from "node:assert/strict";
export async function verifyIchigoZeroWanKaiTraining({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000,trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 await wait(idle,"zero native stand before final cancel proof");
 let f=(await read()).f,away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(away==="ArrowRight"?1:-1),"reverse native facing");await p.keyboard.up(away);await wait(idle,"reverse stand");
 for(const [from,grant] of [["J3",144],["SJ",167]]){
  const at=(await read()).f.tick;if(from==="J3"){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===141,"native third sword");await p.keyboard.up("Numpad1");}
  else{await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="zero-direction-j","native down sword");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");}
  await wait(w=>w.f.p2.frame===grant,"native neutral Bisha grant");const before=(await read()).f.p2.qi;await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="zero-ground-bisha"&&w.f.p2.frame===411,"native neutral Bisha cancel");await p.keyboard.up("Numpad5");await wait(idle,"native chain recovers");
  const r=await trace(at);assert(r.some(x=>x.p2.frame===grant)&&r.some(x=>x.p2.frame===411&&x.p2.qi===before-100));console.log(JSON.stringify({zeroNeutralBishaGrant:[grant,411]}));
 }
 const index=await p.evaluate(()=>{const m=rooftopObserved;m.zeroTransform=0;m.zeroFormAir=0;m.zeroFormScreen=0;m.zeroFlash=0;m.transformAudio=[];const old=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===194&&i.height===2397)m.zeroTransform++;if(i.width===444&&i.height===11837)m.zeroFormAir++;if(i.width===263&&i.height===11957&&this.globalCompositeOperation==="screen")m.zeroFormScreen++;if(i.width===941&&i.height===1166)m.zeroFlash++;}return old.call(this,i,...a);};AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&[29372,17280].includes(this.buffer.length))m.transformAudio.push([this.buffer.length,this.context.currentTime]);return start.apply(this,a);};return m.formats.length;});
 await wait(w=>idle(w)&&w.f.p2.qi===300,"original zero body standing with 300 qi");const start=(await read()).f.tick;
 const j=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox(),k=await p.locator('#local-duel-controls [data-key="Numpad2"]').boundingBox();assert(j&&k);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:j.x+j.width/2,y:j.y+j.height/2},{id:8,x:k.x+k.width/2,y:k.y+k.height/2}]});
 await wait(w=>w.f.p2.active==="zero-wankai"&&w.f.p2.zeroForm===270,"actual native 300qi J+K");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>idle(w)&&w.f.p2.zeroForm===729,"outer F3 native opening returns");
 const rows=await trace(start),held=rows.filter(r=>r.p2.zeroWanKai?.only),handoff=rows.find(r=>r.p2.zeroForm===729&&r.p2.frame===1121),end=rows.find(r=>r.p2.zeroForm===729&&r.p2.frame===1181);
 const obs=await p.evaluate(n=>({heard:rooftopObserved.formats.slice(n),ink:rooftopObserved.zeroTransform,air:rooftopObserved.zeroFormAir,screen:rooftopObserved.zeroFormScreen,flash:rooftopObserved.zeroFlash,dual:rooftopObserved.transformAudio}),index);
 console.log(JSON.stringify({zeroWanKai:true,held:held.length,handoff:handoff?.p2,end:end?.p2,obs}));
 assert(rows.some(r=>r.p2.frame===828&&r.p2.qi===0)&&handoff&&end&&!end.p2.zeroWanKai.only);
 assert(held.length>=210&&held.every(r=>r.p1.x===held[0].p1.x&&r.p1.y===held[0].p1.y&&r.p1.hp===1000&&r.p2.id==="ichigo_zero")&&held.filter(r=>!r.worldRan).length>=209);
 assert(obs.ink>0&&obs.air>0&&obs.screen>0&&obs.flash>0);for(const n of [29952,16189,26262,8261,29372,17280])assert(obs.heard.some(f=>f[2]===n),"original PCM "+n);assert.equal(obs.dual.length,2);assert(Math.abs(obs.dual[0][1]-obs.dual[1][1])<.01);
 let a=(await read()).f,dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.vecX)===9&&Math.abs(w.f.p2.x-w.f.p1.x)<42,"native transformed walking 9");await p.keyboard.up(dir);await wait(idle,"near transformed idle");
 const attack=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.hitRows.some(r=>r.tick>=attack&&r.contacts.some(h=>h.attacker==="p2"&&h.sourceFrame>=177&&h.sourceFrame<=178&&h.hpAfter===970)),"native transformed first J 30");await p.keyboard.up("Numpad1");await wait(idle,"native transformed first J ends");
 const rr=await trace(attack);assert(rr.some(r=>r.p2.frame===176&&Math.abs(r.p2.vecX)===4.5));assert(rr.every(r=>r.p2.zeroForm===729&&r.p2.id==="ichigo_zero"));
 const counter=(await read()).f.tick;await p.keyboard.down("KeyJ");await wait(w=>w.hitRows.some(r=>r.tick>=counter&&r.contacts.some(h=>h.attacker==="p1"&&h.hpAfter===960)),"native transformed receives first J");await p.keyboard.up("KeyJ");await wait(idle,"native transformed hurt returns");const hh=await trace(counter);assert(hh.some(r=>r.p2.frame===1038)&&hh.some(r=>r.p2.frame===1045));console.log(JSON.stringify({zeroTransformJ:30,owner:"ichigo_zero",hurtFrames:[1038,1045]}));
}
