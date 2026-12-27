import assert from "node:assert/strict";
export async function verifyRenjiBishaGrants({p,cdp,wait,read,near=false}){
 const ready=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p2.qi===300&&w.f.p1.hp===1000&&!w.f.p2.renjiUpperShots?.length&&!w.f.p2.renjiDownUShots?.length;
 const pt=async(k,id)=>{const b=await p.locator('[data-key="'+k+'"]').boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
 for(const [source,first,last,action,initial,direction] of [
  ["j3",185,193,"ground",475,null],["up-u",401,411,"ground",475,null],["j2",156,162,"super",798,"ArrowDown"],
  ["up-j",267,273,"upper",603,"ArrowUp"],["down-u",355,364,"upper",603,"ArrowUp"]]){
  if(near&&action==="upper")continue;
  await wait(ready,"start "+source);let f=(await read()).f,away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";
  if(near&&f.p1.y<560){const side=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(side);await wait(w=>w.f.p1.y===570,"target walks off actual roof");await p.keyboard.up(side);await wait(ready,"normal target ground");f=(await read()).f;away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";}
  const move=near?(away==="ArrowRight"?"ArrowLeft":"ArrowRight"):away;
  await p.keyboard.down(move);await wait(w=>w.f.p2.pose==="walk"&&(near?Math.abs(w.f.p1.x-w.f.p2.x)<34:Math.abs(w.f.p1.x-w.f.p2.x)>160),near?"near real opposing body":"face away and whiff precursor");
  await p.keyboard.up(move);await wait(ready,"reset after walk");const start=(await read()).f.tick;
  if(source==="j3"||source==="j2"){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===(source==="j2"?152:174),"held genuine J progression");await p.keyboard.up("Numpad1");}
  else{
   const dir=source==="down-u"?"ArrowDown":"ArrowUp",keys=source==="up-j"?"Numpad1":"Numpad4",mode=source==="up-j"?"renji-direction-j":source==="up-u"?"renji-ground-u":"renji-down-u";
   await p.keyboard.down(dir);await p.keyboard.down(keys);await wait(w=>w.f.p2.active===mode,"original precursor");await p.keyboard.up(keys);await p.keyboard.up(dir);
  }
  await wait(w=>w.f.p2.frame>=first&&w.f.p2.frame<last,"original grant "+source);
  if(source==="down-u"){await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await pt(direction,1),await pt("Numpad5",2)]});}
  else{if(direction)await p.keyboard.down(direction);await p.keyboard.down("Numpad5");}
  await wait(w=>w.f.p2.renjiBisha?.from===source,"normal "+source+"→"+action);
  if(source==="down-u")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad5");if(direction)await p.keyboard.up(direction);}
  await wait(ready,"return and retire detached actions");const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start),i=rows.findIndex(r=>r.p2.renjiBisha?.from===source),prev=rows[i-1].p2,now=rows[i].p2;
  assert(prev.frame>=first&&prev.frame<last&&[initial,initial+1].includes(now.frame));assert.equal(now.qi,action==="super"?0:200);assert.equal(now.vecX,0);
  const cast=rows.slice(i);assert(cast.some(r=>r.p2.renjiBisha?.casterOnly));const hits=cast.flatMap(r=>r.contacts).filter(c=>c.id==="sbs"||c.id==="sbs1");
  if(action==="upper"){assert.deepEqual(hits.map(h=>h.sourceFrame),[5,9,13,17,21,25,38]);assert.deepEqual(hits.map(h=>h.hpBefore-h.hpAfter),[30,30,30,30,30,30,100]);}
  else if(near){
   const strikes=cast.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"&&(action==="super"?["cbs","cbs2"]:["bs","bs2"]).includes(h.id));
   console.log("near special",source,JSON.stringify(strikes.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter])));
   if(action!=="super")assert(strikes.some(h=>h.id==="bs2"),"ordinary I reaches the real target");
   else {
    assert.deepEqual(strikes.filter(h=>h.id==="cbs").map(h=>h.sourceFrame),[956,960,964,968,972,976]);
    if(!strikes.some(h=>h.id==="cbs2")){
     // After the six real pushbacks a finite mid-floor opponent can leave the
     // original narrow finisher. Verify the signed rectangles, never add a hit.
     const geom=await p.evaluate(async rows=>{
      const m=await import("./core/original-stock-renji.mjs"),{readIchigoNarutoJ1TargetBody}=await import("./core/stock-naruto-j.mjs"),{readStockFirstJFrame}=await import("./core/stock-first-j.mjs"),{stockSecondJWorldRect}=await import("./core/stock-second-j.mjs");
      const pack=await m.loadOriginalRenjiSuperBisha();try{return rows.flatMap(({p1:b,p2:a})=>{
       const mark=pack.attackArea(a.frame,a.x,a.y,a.facing),rect=stockSecondJWorldRect(b.active==="hurt"?readIchigoNarutoJ1TargetBody(b.frame):readStockFirstJFrame("ichigo",b.frame)?.body,b);
       if(!mark||!rect||b.hitGap>0||!b.allowBeHit)return [];
       return [Math.max(rect.left-mark.x-mark.width,mark.x-rect.right,rect.top-mark.y-mark.height,mark.y-rect.bottom)];});}finally{pack.dispose();}
     },cast.filter(r=>r.p2.frame>=980&&r.p2.frame<=991));
     assert(geom.length>0&&geom.every(gap=>gap>=0),"an eligible positive original overlap cannot miss: "+geom);console.log("late finisher signed separation",Math.min(...geom));
    }
   }
   for(const h of strikes){assert.equal(h.hpBefore-h.hpAfter,({bs:50,bs2:100,cbs:30,cbs2:300})[h.id]);}
  }else assert(!cast.some(r=>r.contacts.some(h=>h.attacker==="p2")),"remote back-turn is a real whiff");
  console.log("special grant",source,prev.frame,now.frame,now.x-prev.x,now.qi,hits.map(h=>h.hpAfter));
 }
}
