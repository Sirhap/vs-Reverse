import test from "node:test";import assert from "node:assert/strict";import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {createArcadeWinnerFlow,isWinnerMenuSelect,isStockArcadeWinnerNextStage} from "../core/stock-arcade-winner-flow.mjs";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const base=new URL("../core/",import.meta.url);
const get=p=>readFile(new URL("../assets/"+p,import.meta.url));
const catalog=await decodeOriginalArcadeMission(new Uint8Array(await get("stock-arcade/mission.json")));
const {geometry}=JSON.parse(await get("muyecun/stage.json"));
test("real time wins → F92 gate → F26 → single next-stage draw/bonus; cloned mission/exit never admitted",async()=>{
  for(const [keyMode,pick,expected] of [[0,0,"kakashi"],[1,.34,"lee"],[1,.99,"neji"]]){
    const mission=createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",keyMode,aiLevel:1},()=>0);
    const {receipt,score}=await playWinnerSeries(mission,geometry,base);
    assert.deepEqual([receipt.winner,receipt.p1Wins,receipt.cause],[1,2,"time-over"]);
    let calls=0;const params={mission,receipt,score,quotes:["a","b","c"],random:()=>++calls===1?.67:pick};
    for(const other of [{...params,receipt:{...receipt}},{...params,mission:{...mission}},{...params,score:-1}])assert.equal(createArcadeWinnerFlow(other),null);
    const h=createArcadeWinnerFlow(params);assert.equal(createArcadeWinnerFlow(params),null);
    assert.deepEqual([h.read().quote,h.read().score,calls],["c",score,1]);
    for(let i=0;i<90;i++){assert.equal(h.goNext(),false);assert.equal(h.tick({menuSelect:true}).phase,"intro");}
    assert.equal(h.read().frame,91);assert.equal(h.tick().phase,"choices");assert.equal(h.delayedMusic(),true);assert.equal(h.delayedMusic(),false);
    assert.equal(h.goNext(),true);assert.equal(h.goNext(),false);
    for(let i=0;i<16;i++){assert.equal(h.tick({menuSelect:true}).phase,"transition");assert.equal(calls,1);}
    assert.equal(h.read().overlay.frame,26);const n=h.tick().next;
    assert(isStockArcadeWinnerNextStage(n));assert(!isStockArcadeWinnerNextStage({...n}));
    assert.deepEqual([n.index,n.p2.fighter,n.p2.assister,n.map,n.score,calls],[1,expected,"tenten","senlin",score+(keyMode===0?5000:4000),2]);
    for(let i=0;i<5;i++)assert.equal(h.tick().next,n);assert.equal(calls,2);assert.equal(h.delayedMusic(),false);h.dispose();
  }
});
test("original MENU keys only",()=>{for(const k of "JKLUIO")assert(isWinnerMenuSelect("Key"+k));
  for(const c of ["Enter","Space","Escape","KeyW","Numpad1"])assert(!isWinnerMenuSelect(c));});
