import assert from "node:assert/strict";
export function observeNarutoSheets(){
 const sheets=new Map([["44/578","walk"],["47/519","jump"],["54/223","attack"],["59/184","hit"]]),drawn=new Set(),voices=[];
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,start=AudioBufferSourceNode.prototype.start;
 proto.drawImage=function(image,...args){
  const result=Reflect.apply(draw,this,[image,...args]),name=sheets.get(image.width+"/"+image.height);
  if(name&&this.canvas.id==="duel"&&args.length===8)drawn.add(name+"/"+args[1]);return result;
 };
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&this.context.state==="running"&&b?.numberOfChannels===1){
  if(b.sampleRate===44100&&b.length===8064)voices.push(58);if(b.sampleRate===22050&&b.length===16128)voices.push(3);
 }return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__trainingNarutoMedia",{get:()=>({drawn:[...drawn],voices:voices.slice()})});
}
export async function verifyNarutoAdmission({p,cdp,waitFight,init}){
 assert.equal(init.last.p1.id,"ichigo");assert.equal(init.last.p2.id,"naruto");
 const faces=init.hud.draws.filter(d=>d.maskSymbol===113);assert.deepEqual(faces.map(d=>[d.seat,d.id]),[["p1","portrait-ichigo"],["p2","portrait-naruto"]]);
 const down=async code=>{const b=p.locator('#local-duel-controls [data-key="'+code+'"]');assert(await b.isVisible());const r=await b.boundingBox();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:8,x:r.x+r.width/2,y:r.y+r.height/2}]});};
 const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const media=()=>p.evaluate(()=>__trainingNarutoMedia);
 await down("ArrowLeft");const feet=await waitFight(r=>r.p2.left&&r.p2.x<init.last.p2.x-20,"Naruto genuine touch walk");await up();
 await waitFight(r=>!r.p2.left&&r.p2.frame===1,"Naruto walk release");
 await down("Numpad2");const air=await waitFight(r=>r.p2.k&&r.p2.y<540,"Naruto genuine touch jump");await up();
 await waitFight(r=>!r.p2.k&&r.p2.y===570&&r.p2.frame===1,"Naruto returns to original stand");
 const start=(await media()).voices.length;
 await down("Numpad1");await waitFight(r=>r.p2.j&&r.p2.admitted===128,"Naruto genuine touch J");await up();
 await waitFight(r=>!r.p2.j&&r.p2.frame===1,"Far slash completes");assert.equal((await last()).p1.hp,1000);
 assert.deepEqual((await media()).voices.slice(start),[58]);
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<=43,"Naruto keyboard approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
 await waitFight(r=>r.p2.frame===1&&r.p1.frame===1,"both neutral");
 const before=(await media()).voices.length;
 await p.keyboard.down("Numpad1");await waitFight(r=>r.p2.admitted===128,"Naruto genuine keyboard slash");await p.keyboard.up("Numpad1");
 const hit=await waitFight(r=>r.p1.hp===980,"Naruto authentic contact");
 const contact=hit.last.contacts.find(h=>h.attacker==="p2"&&h.target==="p1");
 assert.equal(contact.sourceFrame,132);assert.equal(contact.hpAfter,980);
 await waitFight(r=>r.p1.hp===1000&&r.p1.frame===1&&r.p2.frame===1,"native Mode40 healing");
 const painted=await media();assert.deepEqual(painted.voices.slice(before),[58,3]);
 assert(painted.drawn.some(d=>d.startsWith("walk/2"))&&painted.drawn.includes("jump/75")&&painted.drawn.includes("attack/115")&&painted.drawn.some(d=>d.startsWith("hit/")),JSON.stringify(painted));
 await p.keyboard.down("a");await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x-r.p1.x>140,"retreat to independent normal training baseline");await p.keyboard.up("a");await p.keyboard.up("ArrowRight");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1,"return neutral");
 console.log(JSON.stringify({narutoAdmission:true,mode:40,walk:feet.last.p2.x,jump:air.last.p2.y,touchJ:true,keyboardJ:132,damage:20,recovered:1000,portrait:faces[1].id,draws:painted.drawn,sounds:painted.voices.slice(before)}));
}
