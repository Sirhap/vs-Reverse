import test from "node:test";
import assert from "node:assert/strict";
import {STOCK_PRACTICE_PAUSE as p,createStockPracticePauseState,isStockPracticePauseState,stepStockPracticePauseState}
  from "../core/stock-practice-pause-state.mjs";

function menu(options){
  let current=createStockPracticePauseState(options);
  return {sample(input,opts){const result=stepStockPracticePauseState(current,input,opts);current=result.state;return result;},
    live:()=>current};
}
const sounds=r=>r.events.flatMap(e=>e.soundId?[e.soundId]:[]);

test("Escape is fresh sampled, scoped outside hitstop, and silently resumes on its own game wall",()=>{
  const {sample,live}=menu();
  assert.equal(sample({back:true},{active:false}).receipt.opened,false);
  assert.equal(sample({back:true}).receipt.opened,false,"one held Escape is not queued");
  sample();
  const first=sample({back:true});
  assert.deepEqual([first.state.visible,first.state.focus,first.state.underlineAge,first.state.arrowFrame],[true,2,0,1]);
  assert(isStockPracticePauseState(first.state));
  assert(!isStockPracticePauseState({...first.state}));
  assert.deepEqual(sounds(first.receipt),[223]);
  assert(first.receipt.blockWorld);
  assert(sample({back:true}).state.visible);
  sample();
  const resume=sample({back:true});
  assert.deepEqual([resume.state.visible,resume.receipt.resumeVia,resume.receipt.blockWorld],[false,"escape",false]);
  assert.deepEqual(sounds(resume.receipt),[]);
  sample();
  const reopen=sample({back:true});
  assert.deepEqual(sounds(reopen.receipt),[],"cached Continue focus does not replay the select cue");
  assert(live().underlineAge>0);
});

test("arrow is independent and cached; W/S wraps and same-poll select uses old focus",()=>{
  const {sample}=menu();
  sample({back:true});
  const move=sample({down:true},{animation:true}); // Continue to Game Title
  assert.deepEqual([move.state.focus,move.state.arrowFrame,move.state.underlineAge],[0,2,0]);
  const held=sample({down:true},{animation:true});
  assert.deepEqual([held.state.focus,held.state.arrowFrame,held.state.underlineAge],[0,3,1]);
  sample();
  const same=sample({up:true,select:true},{animation:true});
  assert.deepEqual([same.state.focus,same.state.arrowFrame,same.state.visible],[2,4,true]);
  assert.deepEqual(same.receipt.events.map(e=>[e.type,e.row]),[["focus",2],["preview-only",0]]);
  sample();
  for(let i=0;i<14;i++)assert(sample({}, {animation:true}).receipt.blockWorld);
  const close=sample({down:true,select:true},{animation:true});
  assert.deepEqual([close.state.visible,close.state.focus,close.state.arrowFrame,close.receipt.resumeVia,close.receipt.blockWorld],
    [false,0,5,"continue",true]);
  assert.deepEqual(sounds(close.receipt),[223,224]);
  sample();
  const re=sample({back:true},{animation:true});
  assert.deepEqual([re.state.focus,re.state.arrowFrame,re.state.underlineAge],[2,6,0]);
  assert.deepEqual(sounds(re.receipt),[223]);
});

test("touch first focuses then selects; desktop click is direct and captions remain preview-only",()=>{
  const {sample}=menu(),pointer=(type,row)=>sample({pointer:{type,row}});
  sample({back:true});
  assert.equal(pointer("touch",0).state.focus,0);
  assert.equal(pointer("touch",0).receipt.events[0].type,"preview-only");
  assert.equal(pointer("touch",2).state.visible,true);
  assert.equal(pointer("touch",2).receipt.resumeVia,"continue");
  sample();sample({back:true});
  assert.equal(pointer("hover",1).state.focus,1);
  assert.equal(pointer("click",2).receipt.resumeVia,"continue");
  assert.deepEqual(p.rows.map(r=>[r.label,r.x,r.y]),[["GAME TITLE",100,50],["MOVE LIST",100,125],["CONTINUE",100,200]]);
});

test("source Move List first opens ready, never reuses held select, then waits 100 ms on cached reentry",()=>{
  const {sample}=menu();
  sample({back:true},{nowMs:0});
  sample({up:true},{nowMs:17});
  const enter=sample({select:true},{nowMs:34});
  assert.deepEqual([enter.state.focus,enter.state.moveListVisible,enter.state.moveListReady,
    enter.state.moveListArrowFrame,enter.state.moveListUnderlineAge],[1,true,true,1,0]);
  assert.deepEqual(sounds(enter.receipt),[223,224]);
  assert(sample({select:true},{nowMs:51,animation:true}).state.moveListVisible);
  sample({}, {nowMs:68});
  const back=sample({select:true},{nowMs:85});
  assert.deepEqual([back.state.visible,back.state.focus,back.state.moveListVisible,back.receipt.blockWorld],
    [true,1,false,true]);
  assert.deepEqual(sounds(back.receipt),[224]);
  sample({}, {nowMs:102});
  const again=sample({select:true},{nowMs:119,animation:true});
  assert.deepEqual(sounds(again.receipt),[224]);
  assert.equal(again.state.moveListReady,false);
  assert.equal(again.state.moveListArrowFrame,3,"cached arrow never resets");
  sample({}, {nowMs:135});
  const early=sample({select:true,pointer:{type:"click",row:0}},{nowMs:218});
  assert.equal(early.state.moveListReady,false);
  assert.equal(early.state.moveListVisible,true);
  assert.equal(sample({select:true},{nowMs:219}).state.moveListVisible,true,"released-and-repressed during the delay is not queued");
  sample({}, {nowMs:220});
  assert.equal(sample({select:true},{nowMs:221}).state.moveListVisible,false);
});

test("touch Move List routes its only BACK row; Escape resumes all and private reopen clears the child",()=>{
  const {sample}=menu();
  sample({back:true});
  assert.equal(sample({pointer:{type:"touch",row:1}}).state.moveListVisible,false);
  assert.equal(sample({pointer:{type:"touch",row:1}}).state.moveListVisible,true);
  const touch=sample({pointer:{type:"touch",row:0}});
  assert(touch.state.visible);assert(!touch.state.moveListVisible);assert.deepEqual(sounds(touch.receipt),[224]);
  sample({pointer:{type:"click",row:1}});
  const esc=sample({back:true});
  assert.deepEqual([esc.state.visible,esc.state.moveListVisible,esc.receipt.resumeVia,esc.receipt.blockWorld],
    [false,false,"escape",false]);
  assert.deepEqual(sounds(esc.receipt),[]);
  sample();const reopen=sample({back:true});
  assert.deepEqual([reopen.state.focus,reopen.state.moveListConstructed,reopen.state.moveListVisible],[2,true,false]);
});

test("Title modal defaults to NO, uses prior A/D focus, slides on clock, and modal NO stays paused row0",()=>{
  const {sample}=menu({allowReturnTitle:true});
  sample({back:true},{nowMs:0});
  const open=sample({pointer:{type:"click",row:0}},{nowMs:20});
  assert.deepEqual([open.state.focus,open.state.titleConfirmVisible,open.state.titleConfirmFocus,
    open.state.titleConfirmTweenProgress,open.receipt.returnTitle],[0,true,1,0,false]);
  assert.deepEqual(sounds(open.receipt),[223,224]);
  const half=sample({}, {nowMs:120,animation:true});
  assert.equal(half.state.titleConfirmTweenProgress,.5);
  assert.equal(half.state.titleConfirmArrowFrame,2);
  const oldNo=sample({left:true,select:true},{nowMs:150});
  assert.deepEqual(oldNo.receipt.events.map(e=>e.type),["title-confirm-focus","title-confirm-no"]);
  assert.deepEqual([oldNo.state.focus,oldNo.state.titleConfirmVisible,oldNo.state.visible,
    oldNo.receipt.blockWorld,oldNo.receipt.returnTitle],[0,false,true,true,false]);
  sample();
  const re=sample({select:true});
  assert.equal(re.state.titleConfirmFocus,1);
  assert.equal(re.state.titleConfirmArrowFrame,1);
  assert(sample({select:true}).state.titleConfirmVisible,"parent confirm cannot leak into the modal");
});

test("touch YES first focuses, then one confirmation emits return-title; Escape instead closes and resumes silently",()=>{
  const {sample}=menu({allowReturnTitle:true});
  const pointer=(type,row)=>sample({pointer:{type,row}});
  sample({back:true});
  pointer("touch",0);pointer("touch",0);
  const f=pointer("touch",0);
  assert(f.state.titleConfirmVisible);
  assert.equal(f.state.titleConfirmFocus,0);assert.equal(f.receipt.returnTitle,false);
  const yes=pointer("touch",0);
  assert.deepEqual(yes.receipt.events.map(e=>[e.type,e.soundId]),[["return-title",224]]);
  assert.deepEqual([yes.state.returnedToTitle,yes.state.visible,yes.receipt.resumed,yes.receipt.blockWorld],
    [true,false,false,true]);
  for(const control of [{select:true},{back:true},{pointer:{type:"click",row:0}}]){
    const terminal=sample(control);assert(terminal.receipt.blockWorld);assert(!terminal.receipt.returnTitle);
    assert.equal(terminal.receipt.events.length,0);
  }
  const other=menu({allowReturnTitle:true}).sample;
  other({back:true});other({pointer:{type:"click",row:0}});
  const esc=other({back:true});
  assert.deepEqual([esc.state.titleConfirmVisible,esc.state.visible,esc.receipt.returnTitle,
    esc.receipt.resumeVia,esc.receipt.blockWorld],[false,false,false,"escape",false]);
  assert.deepEqual(sounds(esc.receipt),[]);
});
