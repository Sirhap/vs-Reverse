import test from "node:test";import assert from "node:assert/strict";
import {allowsStockEnergyBurst,startStockEnergyBurst,stepStockEnergyBurst} from "../core/stock-energy-burst.mjs";
const a={alive:true,comicType:0,actionState:21,qi:100,energy:50},input={assist:true};
const j=(power,id="k1",extra={})=>({id,power,isBreakDef:false,...extra});
test("hurt break uses actual accumulated HitVO damage and the native 50 energy / 100 qi thresholds",()=>{
 for(const state of [21,22,23,24])assert(allowsStockEnergyBurst({...a,actionState:state},input,[j(110),j(100)]));
 for(const diff of [{energy:49.999},{qi:99.999},{alive:false},{comicType:1},{actionState:20},{actionState:12}])assert(!allowsStockEnergyBurst({...a,...diff},input,[j(1)]));
 assert(!allowsStockEnergyBurst(a,input,[j(110),j(101)]));assert(allowsStockEnergyBurst(a,input,[j(211,"k1",{powerRate:.999})]));
 assert(!allowsStockEnergyBurst(a,{},[j(1)]));assert(!allowsStockEnergyBurst(a,input,[]));
});
test("only the latest hit vetoes as a Bisha, but breakDefense on any member vetoes",()=>{
 for(const id of ["bs","sbs","kbs2","cbs","xbs3"])assert(!allowsStockEnergyBurst(a,input,[j(1),j(1,id)]));
 assert(allowsStockEnergyBurst(a,input,[j(1,"sbs"),j(1)]));
 assert(!allowsStockEnergyBurst(a,input,[j(1,"k1",{isBreakDef:true}),j(1)]));
 assert.equal(startStockEnergyBurst({},a,input,[j(1)]),null);assert.equal(stepStockEnergyBurst({},{}),null);
});
