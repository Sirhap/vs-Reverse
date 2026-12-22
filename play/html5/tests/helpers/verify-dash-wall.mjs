import assert from "node:assert/strict";
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);

export async function verifyDashWall(page,waitFight,scenario){
  const map=scenario==="map";
  async function walk(slot,key,direction,stop,speed){
    await page.keyboard.down(key);
    await waitFight(r=>r&&direction*(r[slot].x-stop)>=-speed-1e-6,"Approach failed: "+slot);
    await page.keyboard.up(key);
    await waitFight(r=>r&&r[slot].frame===1&&Math.abs(r[slot].x-stop)<1e-6,"Wrong stopping position: "+slot);
  }
  if(!map)await walk("p1","a",-1,74.1,3);
  await walk("p2","ArrowRight",1,map?937.1:777.1,4);
  if(map)await walk("p1","d",1,869.1,3);
  await page.clock.runFor(120);
  await page.keyboard.down("ArrowRight");
  await page.keyboard.down("Numpad3");
  const entry=await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-enter"),"No real dash after approach");
  await page.keyboard.up("Numpad3");
  await page.keyboard.up("ArrowRight");
  if(map)await page.keyboard.down("d");
  const end=await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-idle"),"Dash stopped before the original F49");
  if(map)await page.keyboard.up("d");
  const rows=await page.evaluate(([a,b])=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),
    [entry.last.tick,end.last.tick]);
  let count=0;
  for(let i=1;i<rows.length;i++){
    const prev=rows[i-1],now=rows[i],s=now.dash.wallStep;
    if(!s)continue;
    const limit=s.zoom===1&&prev.p2.vecX!==0?Math.min(990,s.viewLeft+s.viewWidth):990;
    near(s.clampedX,Math.min(prev.p2.x,limit));
    near(now.p2.x,s.clampedX+prev.p2.vecX*.5);
    if(s.touched&&Math.abs(s.clampedX-limit)<1e-6&&now.p2.x>limit){
      assert(map?s.zoom>1:s.zoom===1&&limit<900);
      count++;
    }
    assert(!now.contacts.length&&!now.dash.bodyPair?.pushed&&now.p1.hp===1000&&now.p2.hp===1000);
  }
  assert(count>0&&rows.some(r=>r.dash.frame===44)&&rows.some(r=>r.p2.frame===48));
  const last=end.last;
  assert.deepEqual([last.p2.frame,last.dash.frame],[1,49]);
  if(map){
    assert(rows.some(r=>r.p2.x===1000)&&rows.some(r=>r.p2.x===995));
    near(last.p2.x,990);
    assert(last.p1.x-entry.last.p1.x>60);
  }else{
    const stopped=rows.findIndex(r=>r.p2.vecX===0&&r.p2.frame===45);
    assert(stopped>0);
    near(rows[stopped+1].p2.x,rows[stopped].p2.x);
    assert(!rows[stopped+1].dash.wallStep.touched);
    assert(last.p2.x<900&&last.p2.x>880);
  }
  console.log(JSON.stringify({mode:40,scenario,input:"walk, Numpad3 + right",start:[entry.last.p1.x,entry.last.p2.x],
    end:[last.p1.x,last.p2.x],peak:Math.max(...rows.map(r=>r.p2.x)),clampedMovingFrames:count,
    zoom:rows.find(r=>r.dash.wallStep?.touched).dash.wallStep.zoom,brake:44,idle:49,hp:[last.p1.hp,last.p2.hp]}));
}
