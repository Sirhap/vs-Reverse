import test from "node:test";
import assert from "node:assert/strict";
import {drawStockLoadingStatusText} from "../core/stock-loading-status-text.mjs";

const field = Object.freeze({
  symbolId:97, x:371.1, y:573.4, bounds:Object.freeze([-2,-2,408.6,21.6]),
  align:"right", fontSize:14, color:"#daf8ff",
});
function traceContext(){
  const log=[];
  const c={};
  for(const name of ["save","restore","beginPath","rect","clip","fillText"]){
    c[name]=(...args)=>log.push([name,...args]);
  }
  return {c,log};
}
const round=value=>Math.round(value*100)/100;

test("original free loading wait paints no synthetic resource status",()=>{
  const {c,log}=traceContext();
  assert.equal(drawStockLoadingStatusText(c,field,null),false);
  assert.equal(drawStockLoadingStatusText(c,field,""),false);
  assert.deepEqual(log,[]);
});

test("loading status observes the original right-justified field, clip and gutters",()=>{
  const {c,log}=traceContext();
  const text="正在加载角色：黑崎·一护(1/6)";
  assert.equal(drawStockLoadingStatusText(c,field,text),true);
  assert.deepEqual(log.map(x=>x[0]),["save","beginPath","rect","clip","fillText","restore"]);
  assert.deepEqual(log[2].slice(1).map(round),[369.1,571.4,410.6,23.6]);
  assert.equal(log[4][1],text);
  assert.deepEqual(log[4].slice(2).map(round),[777.7,573.4]);
  assert.equal(c.textAlign,"right");
  assert.equal(c.textBaseline,"top");
  assert.equal(c.fillStyle,"#daf8ff");
  assert.match(c.font,/^14px SimHei/);
});
