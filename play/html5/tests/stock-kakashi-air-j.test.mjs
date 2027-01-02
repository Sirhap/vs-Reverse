import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview,hasStockAirStrikeGrant,consumeKakashiAirStrikeGrant} from "../core/jump-preview-state.mjs";

const asset=path=>readFileSync(new URL("../assets/stock-kakashi-"+path,import.meta.url));
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
const raw=asset("air-j/manifest.json"),m=JSON.parse(raw);

test("#642 F81–92 use six original clips, with tk only at F85–88",()=>{
 assert.equal(sha(raw),"c6b96eab655ec4afdc60e0e9ee15c7df8ecb8718060b9daa0d83dc2c9dca0469");
 assert.equal(m.source,"b99c838c6544afaa4edee34c50f8b27036f3cdd683ec6932fc43a8a8c5b8f958");
 assert.equal(m.actor,642);assert.deepEqual(m.labels,{81:"跳砍"});
 assert.equal(sha(asset("air-j/actor.png")),m.atlas.sha256);
 assert.deepEqual(m.outer,[65536,0,0,65536,-11,-464]);
 assert.deepEqual(Object.values(m.rows).map(r=>r[4][0]),[51,53,53,56,56,58,58,60,60,62,62,62]);
 assert.deepEqual(Object.values(m.cells).map(c=>c.slice(4,6)),[[0,0],[0,6],[0,-13],[0,-16.5],[0,-22.5],[3,-16.5]]);
 const tk=[[48767,0,0,83756,10,-1126],[56656,0,0,107259,-73,-863],
  [59685,0,0,112260,-137,-835],[59685,0,0,112260,-452,-834]];
 for(let f=81;f<93;f++){
  assert.deepEqual(m.rows[f][5],f===81?[28581,0,0,65253,-235,-325]:[27110,0,0,75951,-185,-576]);
  assert.deepEqual(m.rows[f][6],tk[f-85]??null);
 }
});

test("F83 clips the existing #54 at the original OutPoint",()=>{
 const sound=JSON.parse(asset("j1/manifest.json")).audio[144];
 assert.deepEqual(m.cue,{frame:83,id:54,out44:5286});
 assert.deepEqual([sound.id,sound.hz,sound.count],[54,44100,8064]);
 assert.equal(sha(asset("j1/"+sound.path)),"aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29");
});

test("real launch grant is bound to an ordinary movement and can be spent only once",()=>{
 for(const facing of [-1,1])for(const id of ["kakashi","kakashi_sw"]){
  let m=createJumpPreviewState(createStockWalk(id,{x:600,y:570,facing}));
  let launch=false,land=false;
  for(let world=1;world<=90;world++){
   m=stepJumpPreview(m,{jump:world===1},{world,animation:world%2===0,targetX:600+100*facing});
   if(m.evidence.event==="launch"){
    launch=true;
    assert.equal(consumeKakashiAirStrikeGrant({...m}),false);
    assert.equal(consumeKakashiAirStrikeGrant(m),id==="kakashi");
    assert.equal(consumeKakashiAirStrikeGrant(m),false);
   }
   if(m.evidence.event==="land")land=true;
   if(!launch||land)assert.equal(hasStockAirStrikeGrant(m,"kakashi"),false);
  }
  assert(launch&&land);
 }
});
