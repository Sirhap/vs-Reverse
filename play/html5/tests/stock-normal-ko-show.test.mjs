import test from "node:test";
import assert from "node:assert/strict";
import {beginStockNormalKoShow,releaseStockNormalKoDelay,advanceStockNormalKoUi} from "../core/stock-normal-ko-show.mjs";

test("source impact is immediate and card voice is emitted exactly on the genuine elapsed timer receipt",()=>{
  const first=beginStockNormalKoShow({seat:2,x:430,y:570});
  assert.deepEqual(first.events.filter(x=>x.type==="sound").map(x=>x.soundId),[2218]);
  assert.equal(first.events.find(x=>x.type==="schedule-ko-card").delayMs,500);
  let s=first.state;
  for(let i=0;i<31;i++)s=advanceStockNormalKoUi(s,{animation:true}).state;
  assert.equal(s,first.state);
  const c=releaseStockNormalKoDelay(s);
  assert.equal(c.state.frame,145);
  assert.deepEqual(c.events.filter(x=>x.type==="sound").map(x=>x.soundId),[2216]);
  assert.equal(releaseStockNormalKoDelay(c.state).events.length,0);
});

test("all source KO art blanks stay frozen until F190 actual completion, including the flashes back",()=>{
  let s=releaseStockNormalKoDelay(beginStockNormalKoShow({seat:1,x:300,y:570}).state).state;
  const blanks=[],reports=[];
  while(s.phase==="card"){
    const next=advanceStockNormalKoUi(s,{animation:true});
    s=next.state;
    if(s.blank)blanks.push(s.frame);
    reports.push(...next.events);
    if(s.frame!==190)assert.equal(s.wallsLocked,true);
  }
  assert.deepEqual(blanks,[184,186,188,189,190]);
  assert.equal(s.wallsLocked,false);
  assert.equal(reports.filter(e=>e.type==="resume-world-same-wall").length,1);
});
