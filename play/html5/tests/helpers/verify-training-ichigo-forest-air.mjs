import assert from "node:assert/strict";
export function observeIchigoForestAir(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...a){if(this.canvas.id==="duel"&&a.length===8){const m=this.getTransform(),id=({"137/787":"airj","202/1611":"airu","756/756":"impact","56/507":"bullet"})[img.width+"/"+img.height];if(id)draws.push([id,a[1],m.a,m.b]);}return Reflect.apply(draw,this,[img,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){const b=this.buffer,id=b&&!this.loop&&({"44100/1/2778":73,"22050/1/7423":27,"22050/1/15868":84,"22050/1/12691":87,"22050/1/10944":1,"11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__forestAir",{get:()=>({draws:draws.slice(),audio:audio.slice()})});
}
export async function verifyIchigoForestAir({p,cdp,waitFight}){
 const top=315.05,edge=1415.1143035888672,lower=440.1,bottom=556;
 const born=await waitFight(r=>r.p1.y===top&&r.p2.y===top,"Forest original upper platform");assert.equal(born.mapId,"senlin");
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovery");
 const click=async(key,cond)=>{const b=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:37,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});const x=await waitFight(cond,"true touch source entry");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});return x;};
 const climb=async()=>{await p.keyboard.down("Numpad2");await waitFight(r=>r.narutoJump?.event==="air-launch"&&r.narutoJump.jumpTimes===0,"P2 actual double jump returns toward original upper");await p.keyboard.up("Numpad2");await waitFight(r=>r.p2.frame===1&&r.p2.y===top,"P2 genuine upper platform return");};
 const jump=async y=>{await p.keyboard.down("k");await waitFight(r=>r.p1.actionState===14&&r.p1.y<y,"original forest natural launch");await p.keyboard.up("k");};
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<33&&r.p1.facing===1&&r.p2.facing===-1,"forest shoulder gap");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await jump(top-20);await click("KeyJ",r=>r.p1.admitted===87);const j=await waitFight(r=>r.contacts.some(c=>c.id==="tk"&&c.hpAfter===970),"forest true air J hit");assert.deepEqual(j.last.contacts.find(c=>c.id==="tk").hurtVelocity,{x:2,y:6});assert.equal(j.last.p2.y,top);await waitFight(r=>r.p2.frame>=1034&&r.p2.frame<=1040&&r.p2.y>top,"positive tk6 passes original upper floor threshold");const jrest=await idle();assert.equal(jrest.last.p2.y,lower);await climb();
 // Re-open the necessary native bullet registration gap, not by adjusting coordinates.
 await p.keyboard.down("a");await waitFight(r=>r.p2.x-r.p1.x>80,"forest projectile spacing");await p.keyboard.up("a");await idle();
 await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1&&r.p2.x-r.p1.x<70,"face target");await p.keyboard.up("d");await idle();
 await jump(top-60);await click("KeyU",r=>r.p1.admitted===103);const u=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.hpAfter===920),"forest true air U hit");assert.equal(u.last.p2.y,top);assert.deepEqual(u.last.contacts.find(c=>c.id==="tz").hurtVelocity,{x:5,y:5});const drop=await waitFight(r=>r.p2.frame===1046&&r.p2.y>top&&r.p2.x<edge,"tz +5 true drops through higher platform");await waitFight(r=>r.p2.frame===1051&&r.p2.y===lower,"source lower platform fly-land");await waitFight(r=>r.p2.frame===1070&&r.p2.y===lower,"source lower platform down");await idle();await climb();
 // Position target close to the exact original upper platform edge. Positive vertical impulse is retained.
 await p.keyboard.down("d");await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x>=1400&&r.p2.y===top,"forest upper edge");await p.keyboard.up("ArrowRight");await waitFight(r=>r.p1.x>=1320&&r.p1.y===top,"approach from inside");await p.keyboard.up("d");
 await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x<=1398&&r.p2.y===top,"target face inward");await p.keyboard.up("ArrowLeft");await idle();
 const pre=await waitFight(r=>r.p1.y===top&&r.p2.y===top&&r.p2.x-r.p1.x<85&&r.p2.x<edge,"original platforms and gap");
 await jump(top-60);await click("KeyU",r=>r.p1.admitted===103);const e=await waitFight(r=>r.contacts.some(c=>c.id==="tz"&&c.hpAfter===920),"true near edge air U");
 const cross=await waitFight(r=>r.p2.x>edge&&r.p2.y>top&&r.p2.y<lower&&r.p2.frame===1046,"actual fly exits upper edge");const land=await waitFight(r=>r.p2.frame===1051&&r.p2.y===lower,"original lower platform land");const rest=await idle();assert.equal(rest.last.p1.y,top);assert([lower,bottom].includes(rest.last.p2.y));
 // Grounded target is now on a different original layer; a far reversed down shot misses.
 await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<pre.last.p1.x-20,"reverse upper platform");await p.keyboard.up("a");await idle();await jump(top-40);const miss=await click("KeyU",r=>r.p1.admitted===103);await waitFight(r=>r.airUShots?.length,"real detached miss");await idle();const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),miss.last.tick);assert(!trace.some(r=>r.contacts.length));
 const proof=await p.evaluate(()=>__forestAir);assert(proof.draws.some(x=>x[0]==="airj")&&proof.draws.some(x=>x[0]==="airu")&&proof.draws.some(x=>x[0]==="bullet"&&Math.abs(x[3])>.3));assert.deepEqual(proof.audio,[73,27,84,87,1,6,16,22,84,87,1,6,16,22,84,87]);
 console.log(JSON.stringify({map:"senlin",top,airJ:j.last.p2.hp,jRestY:jrest.last.p2.y,airU:u.last.p2.hp,airUDropY:drop.last.p2.y,edgeHit:e.last.p2.hp,cross:[cross.last.p2.x,cross.last.p2.y],land:[land.last.p2.x,land.last.p2.y],rest:rest.last.p2.y,draw:proof.draws.length,audio:proof.audio}));
}
