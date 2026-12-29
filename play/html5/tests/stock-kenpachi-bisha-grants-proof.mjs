import assert from "node:assert/strict";
export async function proveKenpachiBishaGrants(p,c,read,wait){
 const cdp=await c.newCDPSession(p),touch=async(down)=>{if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const b=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(b);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:6,x:b.x+b.width/2,y:b.y+b.height/2}]});};
 const ready=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const getRows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 for(const [route,origin,src,direction,dest] of [["J2-SI",153,160,"ArrowDown",758],["J3-I",174,186,null,584],["WJ-SI",246,269,"ArrowDown",758],["WJ-I",246,269,null,584],["WJ22-WI",246,301,"ArrowUp",645]]){
  await wait(w=>ready(w)&&w.f.p2.qi===300,"native meter "+route);
  if(origin===246)await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=origin&&w.f.p2.frame<=origin+2,route+" parent");await p.keyboard.up("Numpad1");if(origin===246)await p.keyboard.up("ArrowUp");
  if(src===301){await wait(w=>w.f.p2.frame===269,"join original F269");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=287&&w.f.p2.frame<=289,"signed third WJ");await p.keyboard.up("Numpad1");}
  const w=await wait(w=>w.f.p2.frame===src,route+" permission");if(direction)await p.keyboard.down(direction);
  await touch(true);const enter=await wait(w=>w.f.p2.active==="kenpachi-bisha",route+" actual special");await touch(false);if(direction)await p.keyboard.up(direction);
  const rs=await getRows(w.f.tick),i=rs.findIndex(r=>r.p2.active==="kenpachi-bisha");assert(i>=1);assert(rs[i-1].p2.frame>=src&&rs[i-1].p2.frame<=src+1);assert(rs[i].p2.frame>=dest&&rs[i].p2.frame<=dest+1);assert.equal(enter.f.p2.qi,dest===758?0:200);assert(rs[i-1].p2.active!=="move");
  console.log(JSON.stringify({route,from:rs[i-1].p2.frame,to:rs[i].p2.frame,qi:enter.f.p2.qi}));await wait(ready,"ordinary recovery "+route);
 }
}
