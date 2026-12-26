import assert from "node:assert/strict";
export async function trialNarutoGroundBisha(p,whiff){
 const read=()=>p.evaluate(()=>{
  const g=window.bvnStockBleachFirstIntro.ground,a=g.p1,d=g.p2;
  return {reason:g.reason,ax:a.x,dx:d.x,face:a.facing,active:a.active,pose:a.pose,target:d.pose,frame:a.frame,qi:a.qi,dqi:d.qi,hp:d.hp,step:g.tick,
   faceFrame:g.bisha.face,body:!!a.bishaState?.body,flash:g.bisha.flash,shine:g.bisha.shine?.color,hit:a.bishaState?.hit?.vo.id,frozen:!!a.bishaState?.casterOnly,
   shots:g.shots.length,contacts:g.contacts.map(c=>[c.frame,c.hitType,c.hpAfter]),targetFrame:d.frame,fly:d.flyPhase??null};
 });
 const advance=async(ms)=>{await p.clock.runFor(ms);const r=await read();if(r.reason)throw Error(JSON.stringify(r));return r;};
 await p.keyboard.down("i");let r=await advance(90);await p.keyboard.up("i");assert.equal(r.qi,0);assert.notEqual(r.active,"naruto-ground-bisha");
 await p.keyboard.down("s");await p.keyboard.down("u");
 for(let i=0;i<180&&r.qi<100;i++)r=await advance(250);
 assert(r.qi>=100);await p.keyboard.up("u");await p.keyboard.up("s");
 for(let i=0;i<240&&(r.pose!=="idle"||r.target!=="idle"||r.shots);i++)r=await advance(25);
 const dir=whiff?"a":"d";await p.keyboard.down(dir);
 for(let i=0;i<430;i++){r=await advance(15);if(whiff?r.dx-r.ax>230:r.dx-r.ax<=32)break;}
 await p.keyboard.up(dir);if(whiff)assert(r.dx-r.ax>230);else assert(r.dx-r.ax>0&&r.dx-r.ax<=32);
 r=await advance(20);const initial={...r},button=p.locator('#local-duel-controls .p1 [data-key="KeyI"]');assert(await button.isVisible());
 const cdp=whiff?await p.context().newCDPSession(p):null,box=await button.boundingBox();
 const superInput=async on=>{if(!cdp)return on?p.keyboard.down("i"):p.keyboard.up("i");
  return cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]:[]});};
 await superInput(true);
 const frames=new Set(),frozen=new Set(),motion=new Set(),flashes=new Set(),shines=new Set(),flying=new Set();let saw=false,held=true,castX,observedX;
 for(let i=0;i<1800;i++){
  r=await advance(16);
  if(r.active==="naruto-ground-bisha"){
   saw=true;frames.add(r.frame);if(held){await superInput(false);held=false;}
   if(r.frozen){frozen.add(r.step+":"+r.targetFrame+":"+r.ax);assert(r.faceFrame>=2&&!r.body);}
   if(r.flash!=null)flashes.add(r.flash);if(r.shine)shines.add(r.shine);if(r.frame===638)castX=r.ax;if(r.frame>=644)observedX=r.ax;
   if(r.hit)motion.add(r.hit);
  }
  if(r.fly)flying.add(r.fly);
  if(i===60&&!saw)throw Error("neutral I was not consumed: "+JSON.stringify(r));
  if(saw&&r.pose==="idle"&&r.target==="idle")break;
 }
 if(held)await superInput(false);await cdp?.detach();
 const before=initial.qi,after=r.qi,hits=r.contacts.filter(c=>c[0]>=638&&c[0]<685);
 console.log(JSON.stringify({whiff,initial,after:r,frames:[...frames],frozen:[...frozen],motion:[...motion],flashes:[...flashes],shines:[...shines],flying:[...flying]}));
 assert(saw&&frames.has(615)&&frames.has(637)&&frames.has(638)&&frames.has(648)&&frames.has(704)&&frozen.size===1&&flashes.size>6);
 assert.equal(after,before-100);assert(Number.isFinite(castX)&&Math.abs(observedX-castX)>10);
 assert.equal(r.pose,"idle");assert.equal(r.target,"idle");
 if(whiff){assert(frames.has(694)&&!frames.has(651)&&!hits.length);assert.equal(r.hp,initial.hp);assert.equal(r.dqi,initial.dqi);}
 else{assert(frames.has(651)&&frames.has(680)&&frames.has(690));assert.deepEqual([...motion],["bs1","bs3","bs"]);
  assert(hits.length>=3&&hits.at(-1)[1]===5&&initial.hp-r.hp>=140);assert(Math.abs((r.dqi-initial.dqi)-(initial.hp-r.hp)*.08)<1e-8);assert(flying.has("land")&&flying.has("bounce")&&flying.has("get-up"));assert(shines.has("#049ff7")&&shines.has("#ffffff"));}
 const draws=await p.evaluate(()=>window.bleachBishaDraw);console.log(JSON.stringify({draws}));assert(draws.actor>80&&draws.face>10);
 const pcm=await p.evaluate(()=>window.bleachSound.filter(a=>!a[1]).map(a=>a[0]));for(const size of whiff?[13248,18432,15866,9792]:[13248,18432,15866,12096,12691,9995])assert(pcm.includes(size));
}
