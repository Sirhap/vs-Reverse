import assert from "node:assert/strict";
export function observeIchigoGroundMirror(){
 const draws=[],voices=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 const shapes={"132/499":"j2","127/801":"j3","157/2340":"sj","146/2892":"wj","310/1167":"su","160/1233":"wu","121/629":"u","56/507":"bullet"};
 CanvasRenderingContext2D.prototype.drawImage=function(i,...args){const n=shapes[i.width+"/"+i.height];if(this.canvas.id==="duel"&&args.length===8&&n)draws.push([n,Math.sign(this.getTransform().a)]);return Reflect.apply(draw,this,[i,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer&&!this.loop)voices.push(this.buffer.length);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__mirror",{get:()=>({draws:draws.slice(),voices:voices.slice()})});
}
export async function verifyTrainingIchigoGroundMirror({p,cdp,waitFight}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.upUShots?.length??0)===0&&(r.groundUShots?.length??0)===0,"real stand and HP restored");
 await idle();
 // Face P1 at the center right, then real P2 jump left over P1.
 await p.keyboard.down("d");await waitFight(r=>r.p1.x>580,"P1 center right");await p.keyboard.up("d");await idle();
 await p.keyboard.down("Numpad2");await waitFight(r=>r.p2.y<520,"P2 actual crossing jump");await p.keyboard.up("Numpad2");
 await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x<r.p1.x-50&&r.p2.y<560,"P2 crosses actual P1 in air");await p.keyboard.up("ArrowLeft");await idle();
 async function approach(gap){
  let r=(await idle()).last;
  if(r.p2.y<570){await p.keyboard.down("ArrowRight");await waitFight(x=>x.p2.x>308&&x.p2.y===570,"P2 walks off original left rooftop");await p.keyboard.up("ArrowRight");await idle();}
  r=(await idle()).last;
  assert(r.p1.x>r.p2.x,JSON.stringify([r.p1.x,r.p2.x]));
  if(r.p1.facing!==-1){await p.keyboard.down("a");await waitFight(x=>x.p1.facing===-1,"P1 faces actual left");await p.keyboard.up("a");await idle();}
  await p.keyboard.down("ArrowRight");await waitFight(x=>x.p2.facing===1&&x.p1.x-x.p2.x<gap,"actual leftward body spacing");await p.keyboard.up("ArrowRight");r=(await idle()).last;
  assert(r.p1.x>r.p2.x&&r.p1.y===570&&r.p2.y===570);return r;
 }
 const point=async(k,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b);return {id:id+1,x:b.x+b.width/2,y:b.y+b.height/2};};
 const cases=[["chain",["KeyJ"],127,43,["k1","k2","k3"],[40,50,70],["j2","j3"],[8064,7423,8261,9024]],["sj",["KeyS","KeyJ"],186,65,["kj1"],[80],["sj"],[12750,9216]],["wj",["KeyW","KeyJ"],238,43,["kj21","kj21","kj2"],[20,20,60],["wj"],[31744,23040]],["u",["KeyU"],274,95,["zh1"],[80],["u","bullet"],[15868,11291]],["su",["KeyS","KeyU"],306,115,["zh2"],[80],["su"],[17952,8261,9024]],["wu",["KeyW","KeyU"],368,43,["zh3"],[80],["wu","bullet"],[12750,11291]]];
 for(const [i,[kind,keys,frame,gap,ids,powers,shapes,pcm]] of cases.entries()){
  const before=await approach(gap),media=await p.evaluate(()=>__mirror),touch=i%2===0,from=before.tick;
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:await Promise.all(keys.map(point))});else for(const k of keys)await p.keyboard.down(k);
  await waitFight(r=>r.p1.facing===-1&&(r.p1.admitted===frame||frame===274&&r.p1.frame===274),"original left "+kind);
  if(kind==="chain")await waitFight(r=>r.p1.admitted===164,"left original third J");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else for(const k of [...keys].reverse())await p.keyboard.up(k);
  await idle();
  const trace=(await rows()).filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts).filter(c=>c.attacker==="p1"),m=await p.evaluate(()=>__mirror),draw=m.draws.slice(media.draws.length),audio=m.voices.slice(media.voices.length);
  console.log(JSON.stringify({kind,touch,before:[before.p1.x,before.p2.x],hits:hits.map(c=>[c.id,c.sourceFrame,c.hpBefore,c.hpAfter,c.hurtVelocity]),draws:draw.length,pcm:audio}));
  assert.deepEqual(hits.map(h=>h.id),ids);assert.deepEqual(hits.map(h=>h.hpBefore-h.hpAfter),powers);assert(hits.every(h=>h.hurtVelocity.x<0));
  for(const n of shapes)assert(draw.some(x=>x[0]===n&&x[1]===-1),n+" authentic left frame");
  for(const n of pcm)assert(audio.includes(n),n+" original voice");
 }
}
