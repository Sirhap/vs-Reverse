import assert from "node:assert/strict";
export async function verifyRenjiSecondJump({p,cdp,wait,read}){
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle";
 const start=(await wait(idle,"recovered")).f.tick;
 const media=await p.evaluate(()=>{const m=rooftopObserved;m.air172=0;const orig=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"&&image.width===111&&image.height===101&&this.globalCompositeOperation==="lighter")m.air172++;return orig.call(this,image,...args);};return m.formats.length;});
 const key="Numpad2",hold=on=>p.keyboard[on?"down":"up"](key);
 await hold(true);await wait(w=>w.f.p2.frame===55&&w.f.p2.y<565,"original first launch");await hold(false);
 // Natural grant returns five animation callbacks after original midair.
 await wait(w=>w.f.p2.frame===60&&w.f.p2.vecY>=0&&w.f.p2.y>467,"first falling with regrant");
 await hold(true);await wait(w=>w.f.narutoJump.event==="air-launch"||w.f.p2.frame===55&&w.f.narutoJump.jumpTimes===0,"original second jump");await hold(false);
 await wait(w=>w.f.p2.y<410,"real extra height");await wait(w=>w.f.p2.frame===60&&w.f.p2.vecY>=0,"second apex");
 await hold(true);await p.clock.runFor(95);await hold(false);await wait(idle,"natural landing after rejected third jump");
 const rows=await p.evaluate(b=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=b),start),ev=rows.filter(r=>r.narutoJump.event==="air-launch");
 assert.equal(ev.length,1);assert(ev[0].narutoJump.fx.some(e=>e.key==="air"&&e.seat===2));assert.equal(ev[0].narutoJump.jumpTimes,0);
 const {ink,audio}=await p.evaluate(n=>({ink:rooftopObserved.air172,audio:rooftopObserved.formats.slice(n).map(a=>a.join())}),media);assert(ink>0);assert.equal(audio.filter(a=>a==="11025,1,8064").length,2);assert.equal(audio.filter(a=>a==="22050,1,3990").length,1);
 console.log(JSON.stringify({ink,audio,secondAt:ev[0].p2.y,peak:Math.min(...rows.map(r=>r.p2.y)),end:rows.at(-1).p2.frame,airEffect:ev[0].narutoJump.fx}));
 // Roof and ↓+K use the tested map geometry, not a teleport.
 const f=(await read()).f,dir=f.p2.x<500?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&(w.f.p2.x<260||w.f.p2.x>750),"get below source platform");await p.keyboard.up(dir);await wait(idle,"under original platform");
 await hold(true);await wait(w=>w.f.p2.y<486,"jump through source platform");await hold(false);await wait(w=>idle(w)&&w.f.p2.y<500,"authentic platform landing");
 const roof=(await read()).f,keys=["ArrowDown","Numpad2"],points=await Promise.all(keys.map(async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b?.height);return {id:i+1,x:b.x+b.width/2,y:b.y+b.height/2};}));
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});await wait(w=>w.f.p2.frame===65&&w.f.p2.y>roof.p2.y,"source platform drop");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(w=>idle(w)&&w.f.p2.y===570,"ground after drop");
 const after=await p.evaluate(b=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=b),roof.tick);
 assert(after.some(r=>r.p2.vecY===5&&r.p2.frame===65));assert(!after.some(r=>r.narutoJump.event==="air-launch"));console.log(JSON.stringify({roof:roof.p2.y,drop:65,land:570}));
}
