import assert from "node:assert/strict";
import {test} from "node:test";
import {assertSelectionBgmContinuous, assertSelectionBgmHandsToLoading, assertSelectionCueDelta} from "./stock-selection-audio-probe.mjs";

const start = (id,voice,loop=true) => ({type:"start",id,voice,loop,state:"running",offset:0,loopStart:0,loopEnd:0});
const stop = (id,voice) => ({type:"stop",id,voice});
const fighter = [start("select",1)];

test("accepts actual map hover and mixed keyboard/mouse cue order without restarting selection BGM", () => {
  const mouseHover = [...fighter,start(223,2,false)];
  const leftClick = [...mouseHover,start(224,3,false)];
  const keyboardRight = [...leftClick,start(223,4,false)];
  const keyboardConfirm = [...keyboardRight,start(224,5,false)];
  assertSelectionCueDelta(fighter,mouseHover,[223]);
  assertSelectionCueDelta(mouseHover,leftClick,[224]);
  assertSelectionCueDelta(leftClick,keyboardRight,[223]);
  assertSelectionCueDelta(keyboardRight,keyboardConfirm,[224]);
  assert.equal(assertSelectionBgmContinuous(fighter,keyboardConfirm),1);
  assert.throws(()=>assertSelectionCueDelta(mouseHover,leftClick,[223]));
  assert.throws(()=>assertSelectionBgmContinuous(fighter,[...keyboardConfirm,stop("select",1),start("select",6)]));
});

test("selection music must survive map confirmation, then stop before a fresh loop at actual loading", () => {
  const pending = [...fighter,start(224,2,false)];
  const transfer = [...pending,stop("select",1),start("loading",3)];
  assertSelectionBgmHandsToLoading(fighter,pending,transfer);
  assertSelectionCueDelta(pending,transfer,[]);
  assert.throws(()=>assertSelectionBgmHandsToLoading(fighter,transfer,transfer));
  assert.throws(()=>assertSelectionBgmHandsToLoading(fighter,pending,[...pending,start("loading",3),stop("select",1)]));
  assert.throws(()=>assertSelectionBgmHandsToLoading(fighter,pending,[...pending,stop("select",1),start("loading",3,false)]));
});
