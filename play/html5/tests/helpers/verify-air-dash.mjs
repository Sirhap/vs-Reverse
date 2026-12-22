import assert from "node:assert/strict";

export async function verifyAirDash(page,waitFight,seat){
  const first=seat==="p1",jump=first?"k":"Numpad2",dash=first?"l":"Numpad3";
  await page.keyboard.down(jump);
  await waitFight(r=>r?.[seat].frame===54,"Actual jump input did not enter crouch");
  await page.keyboard.up(jump);
  const airborne=await waitFight(r=>r?.[seat].y<545,"Jump did not leave the floor");
  await page.keyboard.down(dash);
  const entered=await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-enter"&&e.airborne),"Airborne L did not spend 30");
  assert.equal(entered.last[seat].energy,70);
  assert(entered.last[seat].y<airborne.last[seat].y);
  await page.keyboard.up(dash);
  const launch=await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-launch"&&e.airborne),"Missing F35 airborne launch");
  const fx=launch.groundDash.fx[0],origin=launch.last[seat];
  assert.deepEqual([fx?.symbol,fx?.sourceFrame,fx?.y],[365,1,origin.y]);
  await page.keyboard.down(dash);
  const end=await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-idle"),"F49 callback never ended aerial dash");
  assert.deepEqual([end.last[seat].frame,end.last[seat].y],[69,origin.y]);
  await page.clock.runFor(48);
  await page.keyboard.up(dash);
  const landed=await waitFight(r=>r?.[seat].frame===74,"No authored landing frame");
  await waitFight(r=>r?.[seat].frame===1&&r[seat].y===570,"Not back at ground idle");
  const trace=await page.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),entered.last.tick);
  const moving=trace.filter(r=>r[seat].active==="dash"),idx=moving.findIndex(r=>r.dash.events.some(e=>e.type==="dash-launch"));
  assert(moving.every(r=>r[seat].y===origin.y));
  assert.equal(moving[idx+1][seat].x-origin.x,first?7.5:-10);
  assert.equal(trace.flatMap(r=>r.dash.events).filter(e=>e.type==="dash-launch").length,1);
  assert.equal(await page.evaluate(()=>window.__bvnTitleAudioProof.filter(a=>a.join(",")==="start,dash-air,running").length),1);
  console.log(JSON.stringify({mode:40,seat,stamina:entered.last[seat].energy,hoverY:origin.y,
    speed:moving[idx+1][seat].x-origin.x,effect:fx.symbol,brake:first?46:44,fall:69,landing:74,
    landY:landed.last[seat].y,final:1,extraLaunch:false}));
}
