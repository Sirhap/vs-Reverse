import assert from "node:assert/strict";
export async function verifyRenjiGroundBisha({p,cdp,wait,read}){
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300;
 await wait(ready,"recover before I");const f=(await read()).f,away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft",toward=away==="ArrowRight"?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>170,"reverse distance");await p.keyboard.up(away);await wait(ready,"ready for reverse I");
 const initial=await p.evaluate(()=>{const m=rooftopObserved;m.bishaArt=m.bishaFace=m.bishaFlash=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===252&&i.height===2570)m.bishaArt++;if(i.width===169&&i.height===120)m.bishaFace++;if(i.width===738&&i.height===424)m.bishaFlash++;}return draw.call(this,i,...a);};return m.formats.length;});
 const begin=(await read()).f.tick;
 await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.renjiBisha?.casterOnly,"real reverse I");await p.keyboard.up("Numpad5");
 await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2.renjiBisha,"reverse I ends");
 const reverse=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),begin);
 const film=reverse.filter(r=>r.p2.renjiBisha?.casterOnly);
 console.log("reverse",JSON.stringify({film:film.length,frames:[film[0]?.p2.frame,film.at(-1)?.p2.frame],qi:film[0]?.p2.qi,first:film[0]?.renjiBisha,contacts:reverse.flatMap(r=>r.contacts)}));
 assert(film.length>=66);assert(film.every(r=>r.p1.x===film[0].p1.x&&r.p1.frame===film[0].p1.frame&&r.p1.hp===1000&&r.p2.qi===200));
 assert(!reverse.some(r=>r.contacts.some(h=>h.attacker==="p2")));assert.equal(film[0].p2.frame,477);assert.equal(film.at(-1).p2.frame,510);assert(reverse.some(r=>r.renjiBisha?.face===71||r.renjiBisha?.face===69));
 await wait(ready,"Qi restored");await p.keyboard.down(toward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<105,"near");await p.keyboard.up(toward);await wait(ready,"stand near");
 const from=(await read()).f.tick;
 const button=await p.locator('[data-key="Numpad5"]').boundingBox();assert(button);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:button.x+button.width/2,y:button.y+button.height/2,id:1}]});
 await wait(w=>w.f.p2.renjiBisha?.casterOnly,"touch I");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2.renjiBisha,"touch ends");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
 const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
 console.log("forward",JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),qi:rows.filter(r=>r.p2.renjiBisha).at(-1)?.p2.qi,body:rows.filter(r=>r.contacts.length).map(r=>[r.p1.x,r.p2.x,r.p1.y,r.p2.y])}));
 assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["bs",1000,950],["bs",950,900],["bs",900,850],["bs",850,800],["bs2",800,700]]);assert(hits.slice(0,-1).every(h=>h.sourceFrame>=514&&h.sourceFrame<=530&&h.hurtVelocity.x===-10));assert(hits.at(-1).sourceFrame>=545&&hits.at(-1).sourceFrame<=554&&hits.at(-1).hurtVelocity.x===5);assert(rows.some(r=>r.p1.flyPhase!==null&&r.p1.actionState===22));assert(rows.filter(r=>r.contacts.length).every(r=>r.p2.qi===200));const obs=await p.evaluate(ix=>({formats:rooftopObserved.formats.slice(ix),art:rooftopObserved.bishaArt,face:rooftopObserved.bishaFace,flash:rooftopObserved.bishaFlash}),initial);console.log("media",JSON.stringify(obs));assert(obs.art>500&&obs.face>0&&obs.flash>0);
 assert.equal(obs.formats.filter(f=>f[2]===7423).length,4);assert(obs.formats.some(f=>f[2]===11635));
 for(const samples of [13248,78336])assert.equal(obs.formats.filter(f=>f[2]===samples).length,2);
 await wait(ready,"recover after forward I");
}
