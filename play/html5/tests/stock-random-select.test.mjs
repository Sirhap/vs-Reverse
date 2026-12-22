import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createStockCharacterSelect,updateStockCharacterSelect} from "../core/stock-character-select-state.mjs";
import {createStockAssistSelect,updateStockAssistSelect} from "../core/stock-assist-select-state.mjs";
import {randomGridPool} from "../core/stock-random-select.mjs";
const grid=name=>JSON.parse(readFileSync(new URL("../assets/"+name+"-select/grid.json",import.meta.url)));
for(const [kind,g,base,size,make,step] of [["fighter",grid("character"),63,[24,48,24],createStockCharacterSelect,updateStockCharacterSelect],
  ["assist",grid("assist"),53,[18,34,16],createStockAssistSelect,updateStockAssistSelect]]){
  test(kind+" pools match the full source roster: comic type, configured list and own prior selections only",()=>{
    for(const [i,count] of size.entries()){
      const pool=randomGridPool(g,base+i),tiles=pool.map(n=>g.slots[n]);
      assert.equal(pool.length,count);assert.equal(new Set(tiles.map(t=>t.id)).size,count);
      assert(tiles.every(t=>t.id&&!t.random&&(i===1||t.comicType===i/2)));
    }
    const own=g.slots[0].id;
    assert.equal(randomGridPool(g,base+1,{selectedFighters:[own]}).some(n=>g.slots[n].id===own),kind==="assist");
  });
  test(kind+" random draws on entry, every other UI callback, never on paint, locks actual pre-confirm candidate",()=>{
    const num=[.01,.51,.99],real=()=>num.shift()??.99;let used=[];
    let s=make(g,{mode:22,now:0,enableStockRandom:true,random:()=>0,fighters:["ichigo","naruto"]});
    const tick=(opt={})=>(s=step(s,{now:600,random:real,admitChoice:({id})=>(used.push(id),id===g.slots[0].id),...opt}));
    tick({pointer:{kind:"touch",slot:base}});assert.equal(s.seats[0].randomPick.draws,1);
    const first=s.seats[0].randomPick.slot;assert.equal(g.slots[first].id,g.slots[0].id);
    tick();assert.equal(s.seats[0].randomPick.draws,1);tick({animation:true});assert.equal(s.seats[0].randomPick.slot,first);
    tick({animation:true});const next=s.seats[0].randomPick.slot;assert.notEqual(next,first);
    tick({pointer:{kind:"touch",slot:base}});assert.equal(s.seats[0].lockedId,null);assert.equal(s.events[0].id,g.slots[next].id);assert.equal(s.events[0].poolHasSupported,true);
    tick({pointer:{kind:"touch",slot:g.slots.findIndex(t=>!t.id)}});assert.equal(s.seats[0].slot,base);
    tick({pointer:{kind:"touch",slot:0}});assert(!s.seats[0].randomPick);
    tick({pointer:{kind:"touch",slot:base},random:()=>0});tick({pointer:{kind:"touch",slot:base},random:()=>.99});
    assert.equal(s.seats[0].lockedId,g.slots[first].id);
    const d=s.seats[0].randomPick.draws;tick({animation:true});assert.equal(s.seats[0].randomPick.draws,d);
    assert.equal(s.seats[1].lockedId,null);
  });
}
