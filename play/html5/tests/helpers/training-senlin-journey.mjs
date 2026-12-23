import assert from "node:assert/strict";
import {returnMapToTitle} from "./training-village-journey.mjs";
export function observeSenlinPaint(){
 const proto=CanvasRenderingContext2D.prototype,base=proto.drawImage;let frame;
 window.forestFrames=[];window.forestAlphaPatterns=new Set();
 proto.drawImage=function(im,...a){
  if(this.canvas.id==="duel"){
   if(im.width===1620&&im.height===718){const t=this.getTransform();frame={camera:[t.a,t.e,t.f],actors:0,front:[]};}
   else if(frame&&im.width===240&&im.height===882){frame.front.push([a[0],this.globalAlpha]);
    if(frame.front.length===4){window.forestFrames.push(frame);window.forestAlphaPatterns.add(frame.front.map(t=>t[1]).join());if(window.forestFrames.length>200)window.forestFrames.shift();frame=null;}}
   else if(frame&&a.length===8)frame.actors++;
  }
  return Reflect.apply(base,this,[im,...a]);
 };
}
export async function verifySenlinJourney({p,live,waitFight,touchOption,until,generation,route}){
 assert(["east","west"].includes(route));assert.equal(live.mapId,"senlin");assert.equal(live.mapMusic,"wind");
 const east=route==="east",seat=east?"p2":"p1",foe=east?"p1":"p2",key=p.keyboard,
  run=east?"ArrowRight":"a",follow=east?"d":"ArrowLeft",approach=east?"ArrowLeft":"d",jump=east?"Numpad2":"k",j=east?"Numpad1":"j";
 const art=()=>p.evaluate(()=>window.forestFrames.filter(r=>r.actors>=2).at(-1));
 const initial=await art();assert.equal(initial.front.length,4);
 const current=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.at(-1));
 console.log(JSON.stringify({forest:route,spawn:[live.last[seat].x,live.last[seat].y],settled:[current[seat].x,current[seat].y],trees:initial.front}));
 // The source spawn settles onto the middle floor. A real jump returns to it; both seats then
 // take a different side: the higher narrow platform is reachable only to the east.
 const from=current[seat].y;assert.equal(from,315.05);
 await key.down(jump);await waitFight(r=>r[seat].y<from-15,"No jump from forest spawn");await key.up(jump);
 await waitFight(r=>r[seat].y===315.05&&r[seat].frame===1,"Original middle forest platform not reached");
 let high=null;
 if(east){
  await key.down(run);await waitFight(r=>r[seat].x>=930,"No access to upper forest platform");await key.up(run);
  await key.down(jump);await waitFight(r=>r[seat].y<290,"Upper jump missing");await key.up(jump);
  high=await waitFight(r=>r[seat].y===266.5&&r[seat].frame===1,"Original high forest platform not reached");
 }
 // Both cross the lower-platform edge with actual inputs; stop between it and
 // the middle edge before walking off; constraining only one player hits camera limits.
 await key.down(run);await key.down(follow);
 await waitFight(r=>east?r[seat].x>=1452:r[seat].x<=159,"Middle platform edge not crossed");
 await key.up(run);await key.up(follow);await waitFight(r=>r[seat].y===440.1,"Did not drop to lower forest platform");
 await key.down(run);await key.down(follow);const atWall=east?1597:18;
 await waitFight(r=>(east?r[seat].x>=atWall:r[seat].x<=atWall)&&r[seat].y===556&&r[foe].y===556,"Forest world edge and ground");
 await key.up(run);await key.up(follow);await waitFight(r=>r[seat].x===atWall&&r[seat].frame===1,"Released source wall clamp");const final=await art();assert.notDeepEqual(final.camera,initial.camera);
 assert.notEqual(final.front[0][0],initial.front[0][0]);assert(final.front.length===4);
 const patterns=await p.evaluate(()=>[...window.forestAlphaPatterns]);assert(patterns.some(k=>k.includes("0.5")&&k.includes("1")),"No independent real-actor tree overlap");
 await key.down(approach);await waitFight(r=>Math.abs(r.p1.x-r.p2.x)<=34,"Forest approach");await key.up(approach);
 await p.clock.runFor(125);await key.down(j);const hit=await waitFight(r=>r[foe].hp===(east?980:960),"No forest native ground contact");await key.up(j);
 await waitFight(r=>r[foe].hp===1000&&r.p1.frame===1&&r.p2.frame===1,"Forest recovery");
 console.log(JSON.stringify({forest:route,highest:high?.last[seat].y,middle:315.05,lower:440.1,ground:556,wall:atWall,hp:hit.last[foe].hp,patterns,front:final.front}));
 await returnMapToTitle({p,waitFight,touchOption,until,generation});
}
