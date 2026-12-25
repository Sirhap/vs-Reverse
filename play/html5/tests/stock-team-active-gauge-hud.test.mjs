import test from "node:test";
import assert from "node:assert/strict";
import {createTeamActiveGauge,stepTeamActiveGauge,createStockTeamActiveGaugeHud} from "../core/stock-team-active-gauge-hud.mjs";

test("original Qi blend/caption crosses a second segment without rewriting inherited Qi",()=>{
 let g=createTeamActiveGauge();
 for(let i=0;i<20;i++)g=stepTeamActiveGauge(g,{qi:101,energy:100},0);
 assert.equal(g.qiProcess,1.01);assert.equal(g.qiCaptionFrame,2);assert.equal(g.qiSegments[0],1);assert(Math.abs(g.qiSegments[1]-.01)<1e-12);
 const after=stepTeamActiveGauge(g,{qi:202,energy:100},0);
 assert(Math.abs(after.qiProcess-1.414)<1e-12);assert.equal(after.qi,202);assert.equal(after.qiCaptionFrame,2);
 let final=after;for(let i=0;i<20;i++)final=stepTeamActiveGauge(final,{qi:202,energy:100},0);
 assert.equal(final.qiCaptionFrame,3);assert(Math.abs(final.qiSegments[2]-.02)<1e-12);
});
test("source energy interpolates .4 and low-energy fill alternates after exactly three callbacks",()=>{
 let g=createTeamActiveGauge();
 const actor={qi:15,energy:20,energyMax:100};
 g=stepTeamActiveGauge(g,actor,1);assert.equal(g.fillFrame,1);assert(Math.abs(g.energyProcess-.68)<1e-12);
 g=stepTeamActiveGauge(g,actor,1);assert.equal(g.fillFrame,1);
 g=stepTeamActiveGauge(g,actor,1);assert.equal(g.fillFrame,2);
 for(let i=0;i<3;i++)g=stepTeamActiveGauge(g,actor,1);
 assert.equal(g.fillFrame,1);
 g=stepTeamActiveGauge(g,{...actor,energyOverLoad:true},1);assert.equal(g.fillFrame,2);
 g=stepTeamActiveGauge(g,{...actor,energy:80},1);assert.equal(g.fillFrame,1);
 assert.equal(stepTeamActiveGauge(g,{qi:301,energy:100},1),null);
 assert.equal(createStockTeamActiveGaugeHud({state:"verified"},{mode:12}),null);
});
