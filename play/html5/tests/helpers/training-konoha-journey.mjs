import assert from "node:assert/strict";
import {returnMapToTitle} from "./training-village-journey.mjs";
// Observe the actual world plane draw depth. The source contains map/bg only; post-actor
// world siblings would be spurious foreground, even if they looked plausible.
export function observeKonohaPaint(){
 const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,save=proto.save,restore=proto.restore;
 const depths=new WeakMap(),frames=[];let current;
 proto.save=function(...a){depths.set(this,(depths.get(this)??0)+1);return Reflect.apply(save,this,a);};
 proto.restore=function(...a){const depth=(depths.get(this)??0)-1;depths.set(this,depth);
   if(this.canvas.id==="duel"&&current&&depth<current.depth-1)current=null;return Reflect.apply(restore,this,a);};
 proto.drawImage=function(image,...args){
  if(this.canvas.id==="duel"){const d=depths.get(this)??0;
   if(image.width===1000&&image.height===222){const m=this.getTransform();current={depth:d,args,camera:[m.a,m.e,m.f],actors:0,front:0};
    frames.push(current);if(frames.length>100)frames.shift();}
   else if(current&&d===current.depth)current.front++;else if(current&&d>current.depth&&args.length===8)current.actors++;
  }
  return Reflect.apply(draw,this,[image,...args]);
 };window.konohaFrames=frames;
}
export async function verifyKonohaJourney({p,live,waitFight,touchOption,until,generation,route}){
 assert.equal(live.mapId,"muyecun");assert.equal(live.mapMusic,"village");assert(["west","east"].includes(route));
 assert.deepEqual([live.last.p1.x,live.last.p1.y,live.last.p2.x,live.last.p2.y],[374.1,569.85,637.1,569.85]);
 const east=route==="east",seat=east?"p2":"p1",enemy=east?"p1":"p2",go=east?"ArrowRight":"a",back=east?"ArrowLeft":"d",jump=east?"Numpad2":"k",attack=east?"Numpad1":"j";
 const paint=()=>p.evaluate(()=>window.konohaFrames.findLast(f=>f.actors>=2));
 const born=await paint();assert(born);assert.equal(born.front,0);
 assert(Math.abs(born.args[0])<.001&&Math.abs(born.args[1]-378.65)<.001&&Math.abs(born.args[2]-1000*65539/65536)<.001&&born.args[3]===222);
 await p.keyboard.down(go);await waitFight(r=>east?r.p2.x>=853:r.p1.x<=108,"Did not reach authored Konoha platform");
 await p.keyboard.up(go);await p.clock.runFor(80);
 async function jumpLand(from,y,twice=false){
  await p.keyboard.down(jump);await waitFight(r=>r[seat].y<from-8,"No real jump");await p.keyboard.up(jump);
  if(twice){await waitFight(r=>r[seat].y<from-50,"First jump did not rise");await p.clock.runFor(65);
    await p.keyboard.down(jump);await p.clock.runFor(70);await p.keyboard.up(jump);}
  return waitFight(r=>Math.abs(r[seat].y-y)<.001&&r[seat].frame===1,"No actual landing on source roof "+y);
 }
 const lower=await jumpLand(570,east?466.6:458.95,!east);
 const upper=east?await jumpLand(466.6,390):null;
 const roof=await paint();assert(roof.actors>=2&&roof.front===0);assert.notDeepEqual(roof.camera,born.camera);
 await p.keyboard.down(back);await waitFight(r=>east?r.p2.x<=769:r.p1.x>=160,"Did not walk off platform");await p.keyboard.up(back);
 const floor=await waitFight(r=>r[seat].y===570,"Did not fall to the main Konoha floor");
 const x=floor.last[seat].x;assert(east?x>711.295&&x<800.25:x>154.395&&x<171.2);
 await p.keyboard.down(back);await waitFight(r=>Math.abs(r.p1.x-r.p2.x)<=34,"Did not reach opponent");await p.keyboard.up(back);await p.clock.runFor(60);
 await p.keyboard.down(attack);const hit=await waitFight(r=>r[enemy].hp===(east?980:960),"Native stock ground hit did not land");await p.keyboard.up(attack);
 await waitFight(r=>r[enemy].hp===1000&&r.p1.frame===1&&r.p2.frame===1,"Native hurt recovery did not complete");
 await p.keyboard.down(east?"d":"ArrowLeft");await p.keyboard.down(go);
 await waitFight(r=>east?r.p2.x>=990:r.p1.x<=10,"No source wall");
 await p.keyboard.up(go);await p.keyboard.up(east?"d":"ArrowLeft");const wall=await waitFight(r=>r[seat].x===(east?990:10),"Wall did not settle");
 const last=await paint();assert.equal(last.front,0);
 console.log(JSON.stringify({konoha:route,lower:lower.last[seat].y,upper:upper?.last[seat].y,gap:[x,570],hp:hit.last[enemy].hp,
   wall:wall.last[seat].x,camera:[born.camera,roof.camera],foreground:last.front}));
 await returnMapToTitle({p,waitFight,touchOption,until,generation});
}
