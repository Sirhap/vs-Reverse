import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {enterRenjiFirstJ} from "../core/stock-renji-first-j.mjs";
test("first grant after Renji touches down is only neutral J at F72; not a standing substitute",()=>{
 let move=createJumpPreviewState(createStockWalk("renji",{x:475,y:570,facing:-1}));
 const result=[];
 for(let tick=1;tick<180;tick++){
  move=stepJumpPreview(move,{jump:tick<4},{world:tick,animation:tick%2===0});
  const jump=move.jumpState;if(jump?.phase!=="landing")continue;
  const a={...move.actor,move,active:"move",alive:true,grounded:true};
  const attempt=i=>enterRenjiFirstJ(a,i,{grounded:true,alive:true,fromLanding:true});
  result.push([a.frame,Boolean(attempt({attack:true}))]);
  assert.equal(attempt({skill:true}),null);assert.equal(attempt({attack:true,up:true}),null);
 }
 assert.deepEqual([...new Set(result.filter(([,ok])=>ok).map(([f])=>f))],[72,73,74]);assert(result.some(([f,ok])=>f===71&&!ok));
});
