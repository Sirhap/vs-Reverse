import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:820,height:650}});
  await page.goto(new URL("core/stock-arcade-continue-presentation.mjs",process.env.BVN_PREVIEW_URL).href);
  await page.evaluate(async()=>{
    const {loadOriginalArcadeContinue}=await import("./original-arcade-continue.mjs");
    const {createArcadeContinuePresentation}=await import("./stock-arcade-continue-presentation.mjs");
    const [pack,actor]=await Promise.all([loadOriginalArcadeContinue(),import("./original-continue-ichigo.mjs").then(a=>a.loadOriginalContinueIchigo())]);if(!actor)throw Error("missing original loser");document.body.innerHTML='<canvas width="800" height="600" style="position:absolute;top:0;left:0"></canvas>';
    const canvas=document.querySelector("canvas"),ac=new AudioContext(),lengths=new Map(["continue","focus","confirm","gameover","f20","f181"].map(k=>[pack.sound(k).length,k]));
    const make=ac.createBufferSource.bind(ac);let log=[];ac.createBufferSource=()=>{const n=make(),start=n.start.bind(n),stop=n.stop.bind(n);
      n.start=(...args)=>{log.push("start:"+lengths.get(n.buffer.length));return start(...args);};
      n.stop=(...args)=>{log.push("stop:"+lengths.get(n.buffer.length));return stop(...args);};return n;};
    let view;window.restart=()=>{view?.dispose();log=[];view=createArcadeContinuePresentation({canvas,pack,score:16453,audioContext:ac,
      drawLoser:actor.draw,onYes:()=>log.push("yes"),onNo:()=>log.push("no"),onBack:()=>log.push("logo")});};
    window.read=()=>({...view.read(),log:log.slice()});
    window.disposeView=()=>view.dispose();window.step=n=>{for(let i=0;i<n;i++)view.tick();return window.read();};window.restart();
  });
  const at=n=>page.evaluate(n=>window.step(n),n),read=()=>page.evaluate(()=>window.read());
  await page.keyboard.press("j");assert.equal((await read()).frame,5);
  assert.equal((await at(44)).frame,49);let ui=await at(1);assert.deepEqual([ui.frame,ui.selected],[50,"yes"]);
  assert.deepEqual(ui.log,["start:continue","start:f20","start:focus"]);
  // 20 seconds elapse with no automatic NO (source stops indefinitely at F50).
  ui=await at(600);assert.equal(ui.frame,50);assert.equal(ui.selected,"yes");
  await page.keyboard.press("d");assert.equal((await read()).selected,"no");await page.keyboard.press("a");await page.keyboard.press("j");
  ui=await read();assert(ui.idle);assert.equal(ui.frame,92);assert.equal(ui.age,0);
  ui=await at(31);assert.equal(ui.frame,123);assert(!ui.log.includes("yes"));ui=await page.evaluate(()=>{window.step(1);window.disposeView();return window.read();});assert(ui.done&&ui.log.includes("yes"));
  assert.equal(ui.log.filter(k=>k==="stop:continue").length,1,"F124 and immediate host dispose must not stop the same voice twice");
  await page.evaluate(()=>window.restart());await at(45);
  await page.touchscreen.tap(664,401);ui=await read();assert.equal(ui.frame,55);assert(!ui.idle);
  ui=await at(29);assert.equal(ui.frame,84);assert(!ui.log.includes("no"));
  ui=await at(1);assert.equal(ui.frame,132);assert.deepEqual(ui.log.slice(-3),["no","start:gameover","stop:continue"]);
  await page.touchscreen.tap(395,523);assert(!(await read()).log.includes("logo"));
  ui=await at(106);assert.equal(ui.frame,238);assert.equal(ui.arrow,"back");assert(ui.log.includes("start:f181"));
  await page.touchscreen.tap(395,523);ui=await read();assert(ui.done&&ui.log.at(-1)==="logo");
  console.log(JSON.stringify({yes:[50,92,123,124],wait20s:50,no:[55,84,132,238],keyboard:true,touch:true,back:"logo",audio:ui.log}));
}finally{await browser.close();}
