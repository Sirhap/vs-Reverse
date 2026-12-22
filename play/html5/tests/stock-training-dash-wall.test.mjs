import assert from "node:assert/strict";
import test from "node:test";
import {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld} from "../core/stock-training-world.mjs";
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);

for(const lane of ["map","camera"])test(`Naruto fixes the ${lane} boundary before spending previous velocity, with a real opposing fighter`,()=>{
  let {state}=createUnverifiedStockTrainingSimulation({groundDashSeat:2,allowGroundDashCross:true});
  const step=(p1={},p2={})=>{
    const s=stepStockTrainingWorld(state,[p1,p2]);state=s.state;return s.receipt;
  };
  step();
  if(lane==="map"){
    for(let i=0;i<75;i++)step({right:true},{right:true});
    for(let i=0;i<90;i++)step({right:true});
  }else{
    for(let i=0;i<100;i++)step({left:true});
    for(let i=0;i<35;i++)step({},{right:true});
  }
  for(let i=0;i<10;i++)step();
  const initialP1=state.battle.p1.x;
  const enter=step({},{right:true,dash:true});
  assert(enter.dash.events.some(e=>e.type==="dash-enter"),"Walking to the wall must not disable dash");
  const rows=[];
  for(let i=0;i<45;i++){
    const prior=state.battle.p2;
    const r=step({right:lane==="map"&&i<30});
    const wall=r.dash.wallStep;
    if(wall&&r.dash.phase!=="idle"){
      const p=state.battle.p2,camera=state.battle.camera;
      const limit=camera.zoom===1&&prior.vecX!==0?Math.min(990,camera.targetRect.x+camera.targetRect.width):990;
      near(wall.clampedX,Math.min(prior.x,limit));
      near(p.x,wall.clampedX+prior.vecX*.5);
      rows.push({x:p.x,limit,wall,frame:p.frame,vec:p.vecX});
    }
    assert.equal(state.battle.p2.hp,1000); assert.equal(r.contacts.length,0);
    if(r.dash.events.some(e=>e.type==="dash-idle"))break;
  }
  assert(rows.some(r=>r.wall.touched&&r.x>r.limit));
  assert(rows.some(r=>r.frame===44)&&rows.some(r=>r.frame===48));
  assert.equal(state.battle.p2.frame,1);
  if(lane==="map"){
    assert(state.battle.p1.x>initialP1+70);
    assert(rows.some(r=>r.x===1000)&&rows.some(r=>r.x===995));
    near(state.battle.p2.x,990);
  }else{
    assert(rows.some(r=>r.wall.zoom===1&&r.limit<900&&r.wall.touched));
    const stopped=rows.findIndex(r=>r.vec===0&&r.frame===45);
    assert(stopped>=0);
    near(rows[stopped+1].x,rows[stopped].x);
    assert.equal(rows[stopped+1].wall.touched,false,"Static fighters are not snapped to the moving camera's bound");
  }
});
